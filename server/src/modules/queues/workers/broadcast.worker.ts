import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { OutboxService } from '../services/outbox.service';
import { WhatsAppService } from '../../whatsapp/whatsapp.service';

@Injectable()
export class BroadcastWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BroadcastWorker.name);
  private isRunning = false;
  private timer: NodeJS.Timeout | null = null;

  // Provider-aware rate limiting: 20 msgs/sec => 50ms delay per job
  private readonly rateLimitDelayMs = 50;

  constructor(
    private readonly outboxService: OutboxService,
    private readonly whatsappService: WhatsAppService,
  ) {}

  onModuleInit() {
    this.startWorker();
  }

  onModuleDestroy() {
    this.stopWorker();
  }

  public startWorker() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.logger.log('Starting Enterprise BullMQ Stateless Broadcast Worker (Rate Limit: 20 msgs/sec)...');
    this.processLoop();
  }

  public stopWorker() {
    this.isRunning = false;
    if (this.timer) clearTimeout(this.timer);
    this.logger.log('Stopped Broadcast Worker');
  }

  private async processLoop() {
    if (!this.isRunning) return;

    try {
      const pendingJobs = await this.outboxService.getPendingMessages(10);

      for (const job of pendingJobs) {
        if (!this.isRunning) break;

        const startTime = Date.now();
        await this.outboxService.markProcessing(job.id);

        try {
          let res;
          if (job.messageType === 'template') {
            res = await this.whatsappService.sendTemplate(job.payload);
          } else {
            res = await this.whatsappService.sendText(job.payload);
          }

          const duration = Date.now() - startTime;
          await this.outboxService.markCompleted(job.id, res.messageId, duration);
          this.logger.log(`[Worker] Job ${job.id} dispatched to ${job.recipientPhone} in ${duration}ms`);
        } catch (error: any) {
          const isPermanent = error.status === 400 || error.message?.includes('Invalid recipient');
          await this.outboxService.handleFailure(job.id, error.message, isPermanent);
        }

        // Throttle rate limit: 20 msgs/sec
        await new Promise((resolve) => setTimeout(resolve, this.rateLimitDelayMs));
      }
    } catch (err: any) {
      this.logger.error(`Worker loop error: ${err.message}`);
    }

    // Schedule next polling tick
    this.timer = setTimeout(() => this.processLoop(), 1000);
  }
}
