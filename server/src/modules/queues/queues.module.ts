import { Module } from '@nestjs/common';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { QueuesController } from './queues.controller';
import { OutboxService } from './services/outbox.service';
import { QueueMetricsService } from './services/queue-metrics.service';
import { BroadcastWorker } from './workers/broadcast.worker';

@Module({
  imports: [WhatsappModule],
  controllers: [QueuesController],
  providers: [OutboxService, QueueMetricsService, BroadcastWorker],
  exports: [OutboxService, QueueMetricsService, BroadcastWorker],
})
export class QueuesModule {}
