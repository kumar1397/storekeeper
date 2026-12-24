import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { DatabaseModule } from '../database/database.module';
import { EventProcessor } from './event.processor';
@Module({
  imports: [
    DatabaseModule,
    BullModule.registerQueue({ name: 'event-processing' }),
  ],
  controllers: [EventsController],
  providers: [EventsService, EventProcessor],
  exports: [BullModule],
})
export class EventsModule {}

