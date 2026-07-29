import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OutboxMessageEntity, OutboxStatus } from '../entities/outbox.entity';
import {
  JobQueuedEvent,
  JobStartedEvent,
  JobCompletedEvent,
  JobFailedEvent,
  RetryScheduledEvent,
  DeadLetterCreatedEvent,
} from '../events/queue.events';

@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);
  private readonly outboxStore: Map<string, OutboxMessageEntity> = new Map();

  constructor(private readonly eventEmitter: EventEmitter2) {}

  public async createOutboxMessage(params: {
    broadcastId?: string;
    recipientPhone: string;
    messageType: 'text' | 'template' | 'image' | 'document' | 'audio' | 'video';
    payload: any;
    maxAttempts?: number;
  }): Promise<OutboxMessageEntity> {
    const id = `out_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const correlationId = `corr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const entity: OutboxMessageEntity = {
      id,
      correlationId,
      broadcastId: params.broadcastId,
      recipientPhone: params.recipientPhone,
      messageType: params.messageType,
      payload: params.payload,
      status: 'PENDING',
      attempts: 0,
      maxAttempts: params.maxAttempts || 4,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.outboxStore.set(id, entity);
    this.eventEmitter.emit('queue.job.queued', new JobQueuedEvent(id, 'broadcast.queue', params.recipientPhone));

    return entity;
  }

  public async getPendingMessages(limit: number = 50): Promise<OutboxMessageEntity[]> {
    const now = new Date().toISOString();
    return Array.from(this.outboxStore.values())
      .filter(
        (m) =>
          m.status === 'PENDING' ||
          (m.status === 'RETRY_SCHEDULED' && m.nextAttemptAt && m.nextAttemptAt <= now),
      )
      .slice(0, limit);
  }

  public async markProcessing(id: string): Promise<OutboxMessageEntity> {
    const msg = this.outboxStore.get(id);
    if (!msg) throw new NotFoundException(`Outbox message ${id} not found`);

    msg.status = 'PROCESSING';
    msg.attempts += 1;
    msg.updatedAt = new Date().toISOString();

    this.eventEmitter.emit('queue.job.started', new JobStartedEvent(id, 'broadcast.queue', msg.attempts));
    return msg;
  }

  public async markCompleted(id: string, providerMessageId: string, durationMs: number): Promise<OutboxMessageEntity> {
    const msg = this.outboxStore.get(id);
    if (!msg) throw new NotFoundException(`Outbox message ${id} not found`);

    msg.status = 'COMPLETED';
    msg.providerMessageId = providerMessageId;
    msg.processedAt = new Date().toISOString();
    msg.updatedAt = new Date().toISOString();

    this.eventEmitter.emit('queue.job.completed', new JobCompletedEvent(id, providerMessageId, durationMs));
    return msg;
  }

  public async handleFailure(id: string, errorReason: string, isPermanent: boolean = false): Promise<OutboxMessageEntity> {
    const msg = this.outboxStore.get(id);
    if (!msg) throw new NotFoundException(`Outbox message ${id} not found`);

    msg.errorReason = errorReason;
    msg.updatedAt = new Date().toISOString();

    if (isPermanent || msg.attempts >= msg.maxAttempts) {
      msg.status = 'DEAD_LETTER';
      this.eventEmitter.emit(
        'queue.dead_letter.created',
        new DeadLetterCreatedEvent(id, msg.recipientPhone, errorReason),
      );
      this.logger.error(`[Outbox] Message ${id} moved to DEAD_LETTER (Attempts: ${msg.attempts}/${msg.maxAttempts})`);
    } else {
      msg.status = 'RETRY_SCHEDULED';

      // Exponential backoff: 1m, 5m, 15m, 1h
      const backoffMinutes = [1, 5, 15, 60][msg.attempts - 1] || 60;
      const nextTime = new Date(Date.now() + backoffMinutes * 60000).toISOString();
      msg.nextAttemptAt = nextTime;

      this.eventEmitter.emit(
        'queue.retry.scheduled',
        new RetryScheduledEvent(id, msg.attempts, nextTime),
      );
      this.logger.warn(`[Outbox] Message ${id} retry scheduled in ${backoffMinutes}m (Attempt ${msg.attempts})`);
    }

    this.eventEmitter.emit('queue.job.failed', new JobFailedEvent(id, errorReason, isPermanent));
    return msg;
  }

  public async replayDeadLetterJob(id: string): Promise<OutboxMessageEntity> {
    const msg = this.outboxStore.get(id);
    if (!msg) throw new NotFoundException(`Outbox message ${id} not found`);

    msg.status = 'PENDING';
    msg.attempts = 0;
    msg.errorReason = undefined;
    msg.nextAttemptAt = undefined;
    msg.updatedAt = new Date().toISOString();

    this.logger.log(`[Outbox] Dead letter message ${id} replayed to PENDING status`);
    return msg;
  }

  public async getDeadLetterMessages(): Promise<OutboxMessageEntity[]> {
    return Array.from(this.outboxStore.values()).filter((m) => m.status === 'DEAD_LETTER');
  }

  public async getOutboxStats() {
    const all = Array.from(this.outboxStore.values());
    return {
      total: all.length,
      pending: all.filter((m) => m.status === 'PENDING').length,
      processing: all.filter((m) => m.status === 'PROCESSING').length,
      completed: all.filter((m) => m.status === 'COMPLETED').length,
      failed: all.filter((m) => m.status === 'FAILED').length,
      retryScheduled: all.filter((m) => m.status === 'RETRY_SCHEDULED').length,
      deadLetter: all.filter((m) => m.status === 'DEAD_LETTER').length,
    };
  }
}
