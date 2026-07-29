export type WhatsAppMessageType =
  | 'text'
  | 'image'
  | 'document'
  | 'audio'
  | 'video'
  | 'template'
  | 'location'
  | 'contacts'
  | 'interactive'
  | 'reaction';

export type WhatsAppMessageStatus = 'queued' | 'sent' | 'delivered' | 'read' | 'failed';

export interface WhatsAppSentResponse {
  success: boolean;
  messageId: string;
  recipientPhone: string;
  timestamp: string;
  provider: string;
  metaRaw?: any;
}
