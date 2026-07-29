export type OutboxStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'RETRY_SCHEDULED'
  | 'DEAD_LETTER';

export interface OutboxMessageEntity {
  id: string;
  correlationId: string;
  broadcastId?: string;
  recipientPhone: string;
  messageType: 'text' | 'template' | 'image' | 'document' | 'audio' | 'video';
  payload: any;
  status: OutboxStatus;
  attempts: number;
  maxAttempts: number;
  errorReason?: string;
  nextAttemptAt?: string;
  providerMessageId?: string;
  createdAt: string;
  updatedAt: string;
  processedAt?: string;
}
