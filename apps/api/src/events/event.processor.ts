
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

    console.log(`Processing event: ${eventId}`);

    // 1. Find the event in PostgreSQL.
    const event = await this.database.commerceEvent.findUnique({
      where: { id: eventId },
      include: { order: true },
    });

    if (!event || !event.order) {
      throw new Error(`Event or associated order not found: ${eventId}`);
    }

    // 2. Mark the event as processing.
    await this.database.commerceEvent.update({
      where: { id: eventId },
      data: { status: 'PROCESSING' },
    });

    try {
      // 3. Determine whether the event changes the Order status.
      const nextStatus = getNextOrderStatus(
        event.eventType,
        event.order.status,
      );

      // 4. Apply the transition when valid.
      if (nextStatus) {
        await this.database.order.update({
          where: { id: event.order.id },
          data: { status: nextStatus },
        });
      }

      // 5. Mark processing as complete.
      await this.database.commerceEvent.update({
        where: { id: eventId },
        data: {
          status: 'PROCESSED',
          processedAt: new Date(),
        },
      });

      console.log(`Successfully processed event: ${eventId}`);
    } catch (error) {
      await this.database.commerceEvent.update({
        where: { id: eventId },
        data: { status: 'FAILED' },
      });

      throw error;
    }
  }
}
