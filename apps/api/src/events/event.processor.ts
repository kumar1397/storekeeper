import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

import { DatabaseService } from '../database/database.service';
import { getNextOrderStatus } from './validators/order-transition.validator';

@Processor('event-processing')
export class EventProcessor extends WorkerHost {
  constructor(private readonly database: DatabaseService) {
    super();
  }

  async process(job: Job<{ eventId: string }>): Promise<void> {
    const { eventId } = job.data;

    const event = await this.database.commerceEvent.findUnique({
      where: { id: eventId },
      include: { order: true },
    });

    if (!event || !event.order) {
      throw new Error(`Event or associated order not found: ${eventId}`);
    }

    if (event.status === 'PROCESSED') {
      return;
    }

    await this.database.commerceEvent.update({
      where: { id: eventId },
      data: { status: 'PROCESSING' },
    });

    try {
      await this.database.$transaction(async (tx) => {
        const order = event.order!;
        const now = new Date();

        // Handle order status transitions.
        const nextStatus = getNextOrderStatus(event.eventType, order.status);

        if (nextStatus) {
          await tx.order.update({
            where: { id: order.id },
            data: {
              status: nextStatus,
              statusUpdatedAt: now,
            },
          });
        }

        // Handle payment status changes.
        if (
          event.eventType === 'PAYMENT_FAILED' ||
          event.eventType === 'PAYMENT_SUCCESSFUL' ||
          event.eventType === 'PAYMENT_PENDING'
        ) {
          const paymentStatus =
            event.eventType === 'PAYMENT_FAILED'
              ? 'FAILED'
              : event.eventType === 'PAYMENT_SUCCESSFUL'
                ? 'SUCCEEDED'
                : 'PENDING';

          await tx.order.update({
            where: { id: order.id },
            data: {
              paymentStatus,
              paymentStatusUpdatedAt: now,
            },
          });
        }

        // Define immediate incident types.
        const incidentType =
          event.eventType === 'PAYMENT_FAILED'
            ? 'PAYMENT_FAILURE'
            : event.eventType === 'ORDER_PROCESSING_FAILED'
              ? 'ORDER_PROCESSING_FAILURE'
              : null;

        // Avoid creating duplicate incidents for the same order and type.
        if (incidentType) {
          const existingIncident = await tx.incident.findFirst({
            where: {
              orderId: order.id,
              type: incidentType,
            },
          });

          if (!existingIncident) {
            const isPaymentFailure = incidentType === 'PAYMENT_FAILURE';

            await tx.incident.create({
              data: {
                storeId: event.storeId,
                orderId: order.id,
                type: incidentType,
                severity: 'HIGH',
                title: isPaymentFailure
                  ? 'Payment failed'
                  : 'Order processing failed',
                description: isPaymentFailure
                  ? `Payment failed for order ${order.externalOrderId}.`
                  : `Order processing failed for order ${order.externalOrderId}.`,
              },
            });
          }
        }

        await tx.commerceEvent.update({
          where: { id: eventId },
          data: {
            status: 'PROCESSED',
            processedAt: now,
          },
        });
      });

      console.log(`Successfully processed event: ${eventId}`);
    } catch (error) {
      const maxAttempts = job.opts.attempts ?? 1;
      const isFinalAttempt = job.attemptsMade + 1 >= maxAttempts;

      await this.database.commerceEvent.update({
        where: { id: eventId },
        data: {
          status: isFinalAttempt ? 'FAILED' : 'PROCESSING',
        },
      });

      throw error;
    }
  }
}
