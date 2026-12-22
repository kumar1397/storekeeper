import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('event-processing')
export class EventProcessor extends WorkerHost {
  async process(job: Job): Promise<void> {
    console.log('Processing event job:', job.data);
  }
}