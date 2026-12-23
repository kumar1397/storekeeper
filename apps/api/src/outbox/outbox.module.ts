import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

import { DatabaseModule } from '../database/database.module';
import { OutboxDispatcherService } from './outbox-dispatcher.service';

@Module({
  imports: [
    DatabaseModule,
    BullModule.registerQueue({
      name: 'event-processing',
    }),
  ],
  providers: [OutboxDispatcherService],
})
export class OutboxModule {}