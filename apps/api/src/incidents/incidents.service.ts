import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

@Injectable()
export class IncidentsService {
  constructor(private readonly database: DatabaseService) {}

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

    if (incident.status === 'RESOLVED') {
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

    return this.database.$transaction(async (tx) => {
      const now = new Date();

      const updatedOrder = await tx.order.update({
        where: { id: incident.order!.id },
        data: {
          status: 'PROCESSING',
          statusUpdatedAt: now,
        },
      });

      const updatedIncident = await tx.incident.update({
        where: { id: incident.id },
        data: {
          status: 'RESOLVED',
          resolvedAt: now,
        },
      });

      return {
        message: 'Order recovered successfully',
        order: updatedOrder,
        incident: updatedIncident,
      };
    });
  }
}
