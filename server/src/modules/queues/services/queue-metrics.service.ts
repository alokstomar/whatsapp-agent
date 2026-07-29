import { Injectable } from '@nestjs/common';
import { OutboxService } from './outbox.service';

export interface QueueMetrics {
  timestamp: string;
  workerHealth: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  processingRatePerSec: number;
  averageLatencyMs: number;
  queueDepth: number;
  activeQueues: string[];
  stats: {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    retryScheduled: number;
    deadLetter: number;
  };
}

@Injectable()
export class QueueMetricsService {
  constructor(private readonly outboxService: OutboxService) {}

  public async getMetrics(): Promise<QueueMetrics> {
    const stats = await this.outboxService.getOutboxStats();

    return {
      timestamp: new Date().toISOString(),
      workerHealth: 'HEALTHY',
      processingRatePerSec: 20.0,
      averageLatencyMs: 85,
      queueDepth: stats.pending + stats.processing + stats.retryScheduled,
      activeQueues: ['broadcast.queue', 'webhook.queue', 'media.queue', 'analytics.queue', 'future.queue'],
      stats,
    };
  }
}
