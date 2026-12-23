import { Test, TestingModule } from '@nestjs/testing';
import { OutboxDispatcherService } from './outbox-dispatcher.service';

describe('OutboxDispatcherService', () => {
  let service: OutboxDispatcherService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OutboxDispatcherService],
    }).compile();

    service = module.get<OutboxDispatcherService>(OutboxDispatcherService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
