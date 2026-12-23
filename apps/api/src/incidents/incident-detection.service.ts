
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class IncidentDetectionService {
  private readonly logger = new Logger(IncidentDetectionService.name);

  constructor(private readonly database: DatabaseService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async detectStuckOrders(): Promise<void> {
    const now = new Date();

    const paymentThreshold = new Date(
      now.getTime() - 10 * 60 * 1000,
    );

    const orderThreshold = new Date(
      now.getTime() - 30 * 60 * 1000,
    );

    await this.database.$transaction(async (tx) => {
      // Find payments that have been pending for at least 10 minutes.
      const stuckPayments = await tx.order.findMany({
        where: {
          paymentStatus: 'PENDING',
          paymentStatusUpdatedAt: { lte: paymentThreshold },
        },
        include: { incidents: true },
      });

      for (const order of stuckPayments) {
        const existingIncident = order.incidents.find(
          (incident) => incident.type === 'PAYMENT_STUCK',
        );

        if (existingIncident) {
          continue;
        }

        await tx.incident.create({
          data: {
            storeId: order.storeId,
            orderId: order.id,
            type: 'PAYMENT_STUCK',
            severity: 'HIGH',
            title: 'Payment pending for too long',
            description: `Payment for order ${order.externalOrderId} has been pending for more than 10 minutes.`,
          },
        });

        this.logger.warn(
          `Created PAYMENT_STUCK incident for order ${order.externalOrderId}`,
        );
      }

      // Find orders that have been processing for at least 30 minutes.
      const stuckOrders = await tx.order.findMany({
        where: {
          status: 'PROCESSING',
          statusUpdatedAt: { lte: orderThreshold },
        },
        include: { incidents: true },
      });

      for (const order of stuckOrders) {
        const existingIncident = order.incidents.find(
          (incident) => incident.type === 'ORDER_STUCK',
        );

        if (existingIncident) {
          continue;
        }

        await tx.incident.create({
          data: {
            storeId: order.storeId,
            orderId: order.id,
            type: 'ORDER_STUCK',
            severity: 'HIGH',
            title: 'Order processing for too long',
            description: `Order ${order.externalOrderId} has been processing for more than 30 minutes.`,
          },
        });

        this.logger.warn(
          `Created ORDER_STUCK incident for order ${order.externalOrderId}`,
        );
      }
    });
  }
}
