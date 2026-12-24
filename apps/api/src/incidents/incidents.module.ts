import { Module } from '@nestjs/common';
import { IncidentsController } from './incidents.controller';
import { IncidentsService } from './incidents.service';
import { IncidentDetectionService } from './incident-detection.service';
import { DatabaseModule } from '../database/database.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [DatabaseModule, EventsModule],
  controllers: [IncidentsController],
  providers: [IncidentsService, IncidentDetectionService],
})
export class IncidentsModule {}