import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Interval } from '@nestjs/schedule';
import { Queue } from 'bullmq';

import { DatabaseService } from '../database/database.service';

@Injectable()
export class OutboxDispatcherService {
  private readonly logger = new Logger(OutboxDispatcherService.name);
  private isRunning = false;

  constructor(
    private readonly database: DatabaseService,
    @InjectQueue('event-processing')
    private readonly eventQueue: Queue,
  ) {}

  @Interval(5000)
  async dispatchPendingMessages(): Promise<void> {
    // Prevent overlapping runs in this application instance.
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;

    try {
      const messages = await this.database.outboxMessage.findMany({
        where: {
          status: 'PENDING',
        },
        orderBy: {
          createdAt: 'asc',
        },
        take: 10,
      });

      for (const message of messages) {
        try {
          await this.eventQueue.add(
            'process-event',
            {
              eventId: message.eventId,
            },
            {
              jobId: `outbox-${message.id}`,
              attempts: 3,
              backoff: {
                type: 'exponential',
                delay: 1000,
              },
            },
          );

          await this.database.outboxMessage.update({
            where: {
              id: message.id,
            },
            data: {
              status: 'PUBLISHED',
              publishedAt: new Date(),
            },
          });

          this.logger.log(
            `Published outbox message: ${message.id}`,
          );
        } catch (error) {
          this.logger.error(
            `Failed to publish outbox message: ${message.id}`,
            error instanceof Error ? error.stack : String(error),
          );

          // Stop this batch. Pending messages can be retried next time.
          break;
        }
      }
    } catch (error) {
      this.logger.error(
        'Failed to read pending outbox messages',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      this.isRunning = false;
    }
  }
}