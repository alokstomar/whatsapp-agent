import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OutboxService } from './services/outbox.service';
import { QueueMetricsService } from './services/queue-metrics.service';
import { ReplayJobDto } from './dto/replay-job.dto';

@ApiTags('Enterprise Queue & Worker Monitoring')
@Controller('queues')
export class QueuesController {
  constructor(
    private readonly outboxService: OutboxService,
    private readonly metricsService: QueueMetricsService,
  ) {}

  @Get('status')
  @ApiOperation({ summary: 'Get current queue and outbox counts' })
  async getStatus() {
    const stats = await this.outboxService.getOutboxStats();
    return {
      message: 'Queue status retrieved',
      data: stats,
    };
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Get real-time queue observability metrics (latency, rate, worker health)' })
  async getMetrics() {
    const metrics = await this.metricsService.getMetrics();
    return {
      message: 'Queue metrics retrieved',
      data: metrics,
    };
  }

  @Get('dlq')
  @ApiOperation({ summary: 'List all messages currently in the Dead Letter Queue (DLQ)' })
  async getDeadLetters() {
    const dlqJobs = await this.outboxService.getDeadLetterMessages();
    return {
      message: 'Dead Letter Queue jobs retrieved',
      count: dlqJobs.length,
      data: dlqJobs,
    };
  }

  @Post('dlq/replay')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replay a dead-letter job back to pending queue' })
  @ApiResponse({ status: 200, description: 'Job replayed successfully' })
  async replayJob(@Body() dto: ReplayJobDto) {
    const replayed = await this.outboxService.replayDeadLetterJob(dto.jobId);
    return {
      message: `Job '${dto.jobId}' replayed to queue`,
      data: replayed,
    };
  }
}
