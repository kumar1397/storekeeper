import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { GeminiService } from '../ai/gemini.service';

@Injectable()
export class IncidentsService {
  constructor(
    private readonly database: DatabaseService,
    private readonly geminiService: GeminiService,
  ) {}

  async findAll(filters: {
    status?: string;
    severity?: string;
    type?: string;
  }) {
    return this.database.incident.findMany({
      where: {
        ...(filters.status && { status: filters.status as any }),
        ...(filters.severity && { severity: filters.severity }),
        ...(filters.type && { type: filters.type }),
      },
      include: {
        order: true,
        store: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const incident = await this.database.incident.findUnique({
      where: { id },
      include: {
        order: true,
        store: true,
      },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found');
    }

    return incident;
  }

  async resolve(id: string) {
    const incident = await this.database.incident.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found');
    }

    if (incident.status === 'RESOLVED') {
      throw new BadRequestException('Incident is already resolved');
    }

    if (incident.type === 'ORDER_PROCESSING_FAILURE') {
      if (!incident.order) {
        throw new BadRequestException(
          'Cannot resolve incident without an associated order',
        );
      }

      if (incident.order.status !== 'PROCESSING') {
        throw new BadRequestException(
          'Cannot resolve incident: order processing has not been recovered',
        );
      }
    }

    return this.database.incident.update({
      where: { id },
      data: {
        status: 'RESOLVED',
        resolvedAt: new Date(),
      },
    });
  }

  async retry(id: string) {
    const incident = await this.database.incident.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!incident) {
      throw new NotFoundException('Incident not found');
    }

    if (incident.status !== 'OPEN') {
      throw new BadRequestException('Incident is already resolved');
    }

    if (incident.type !== 'ORDER_PROCESSING_FAILURE') {
      throw new BadRequestException(
        'Automatic recovery is not supported for this incident type',
      );
    }

    if (!incident.order) {
      throw new BadRequestException(
        'Cannot recover incident without an associated order',
      );
    }

    if (incident.order.status !== 'CONFIRMED') {
      throw new BadRequestException(
        `Order cannot be recovered from status ${incident.order.status}`,
      );
    }

    if (incident.order.paymentStatus !== 'SUCCEEDED') {
      throw new BadRequestException(
        'Cannot recover order because payment has not succeeded',
      );
    }

    return this.database.$transaction(async (tx) => {
      const now = new Date();

      const orderUpdate = await tx.order.updateMany({
        where: {
          id: incident.order!.id,
          status: 'CONFIRMED',
          paymentStatus: 'SUCCEEDED',
        },
        data: {
          status: 'PROCESSING',
          statusUpdatedAt: now,
        },
      });

      if (orderUpdate.count !== 1) {
        throw new BadRequestException(
          'Order is no longer eligible for recovery',
        );
      }

      const incidentUpdate = await tx.incident.updateMany({
        where: {
          id: incident.id,
          status: 'OPEN',
        },
        data: {
          status: 'RESOLVED',
          resolvedAt: now,
        },
      });

      if (incidentUpdate.count !== 1) {
        throw new BadRequestException('Incident is no longer open');
      }

      const updatedOrder = await tx.order.findUnique({
        where: { id: incident.order!.id },
      });

      const updatedIncident = await tx.incident.findUnique({
        where: { id: incident.id },
      });

      return {
        message: 'Order recovered successfully',
        order: updatedOrder,
        incident: updatedIncident,
      };
    });
  }

  async analyze(id: string) {
    const incident = await this.findOne(id);

    return this.geminiService.analyzeIncident({
      type: incident.type,
      severity: incident.severity,
      title: incident.title,
      description: incident.description,
      order: incident.order
        ? {
            status: incident.order.status,
            paymentStatus: incident.order.paymentStatus,
            externalOrderId: incident.order.externalOrderId,
          }
        : null,
    });
  }

  async analyzeAndRecover(id: string) {
    const analysis = await this.analyze(id);

    if (analysis.recommendedAction !== 'RETRY_ORDER_PROCESSING') {
      return {
        analysis,
        recovery: {
          executed: false,
          message:
            'AI recommended manual investigation. No recovery was executed.',
        },
      };
    }

    const incident = await this.findOne(id);

    if (
      !incident.order ||
      incident.order.status !== 'CONFIRMED' ||
      incident.order.paymentStatus !== 'SUCCEEDED'
    ) {
      return {
        analysis,
        recovery: {
          executed: false,
          message:
            'Recovery rejected: order is not eligible for processing retry.',
        },
      };
    }

    const result = await this.retry(id);

    return {
      analysis,
      recovery: {
        executed: true,
        result,
      },
    };
  }
}
