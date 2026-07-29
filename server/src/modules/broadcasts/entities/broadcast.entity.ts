export type BroadcastLifecycleStatus =
  | 'draft'
  | 'scheduled'
  | 'queued'
  | 'sending'
  | 'sent'
  | 'delivered'
  | 'read'
  | 'failed'
  | 'cancelled';

export type RecipientDeliveryStatus = 'queued' | 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface BroadcastRecipient {
  id: string;
  broadcastId: string;
  employeeId: string;
  phone: string;
  name: string;
  department: string;
  resolvedMessage: string;
  status: RecipientDeliveryStatus;
  providerMessageId?: string;
  errorReason?: string;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
}

export interface BroadcastEntity {
  id: string;
  name: string;
  type: 'manual' | 'scheduled';
  status: BroadcastLifecycleStatus;
  templateId?: string | null;
  templateName?: string | null;
  language?: string;
  rawMessage: string;
  attachmentIds?: string[];
  recipientIds: string[];
  audienceCount: number;
  delivered: number;
  read: number;
  failed: number;
  replied: number;
  createdAt: string;
  updatedAt: string;
  sentAt: string | null;
  scheduledAt: string | null;
  schedulerType?: 'INTERVAL' | 'MANUAL' | 'FOLLOW_UP';
  scheduleConfig?: any;
  recipients?: BroadcastRecipient[];
}
