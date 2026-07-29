import { Injectable, Logger } from '@nestjs/common';

export interface NormalizedInboundMessage {
  providerMessageId: string;
  senderPhone: string;
  senderName: string;
  type: 'text' | 'image' | 'document' | 'video' | 'audio' | 'location' | 'contacts' | 'interactive' | 'reaction';
  content: string;
  media?: {
    id: string;
    url?: string;
    mimeType?: string;
    filename?: string;
    caption?: string;
  };
  location?: {
    latitude: number;
    longitude: number;
    name?: string;
    address?: string;
  };
  reaction?: {
    emoji: string;
    targetMessageId: string;
  };
  timestamp: string;
}

export interface NormalizedStatusUpdate {
  providerMessageId: string;
  recipientPhone: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: string;
  errorCode?: number;
  errorMessage?: string;
}

@Injectable()
export class WebhookNormalizerService {
  private readonly logger = new Logger(WebhookNormalizerService.name);

  public normalizeMessages(payload: any): NormalizedInboundMessage[] {
    const results: NormalizedInboundMessage[] = [];
    const entries = payload?.entry || [];

    for (const entry of entries) {
      for (const change of entry.changes || []) {
        const val = change?.value;
        if (!val || !val.messages) continue;

        const contacts = val.contacts || [];
        const contactMap: Record<string, string> = {};
        for (const c of contacts) {
          contactMap[c.wa_id] = c.profile?.name || 'Customer';
        }

        for (const msg of val.messages) {
          try {
            const normalized = this.parseSingleMessage(msg, contactMap);
            if (normalized) results.push(normalized);
          } catch (err: any) {
            this.logger.error(`Failed to parse incoming message ${msg.id}: ${err.message}`);
          }
        }
      }
    }

    return results;
  }

  public normalizeStatuses(payload: any): NormalizedStatusUpdate[] {
    const results: NormalizedStatusUpdate[] = [];
    const entries = payload?.entry || [];

    for (const entry of entries) {
      for (const change of entry.changes || []) {
        const val = change?.value;
        if (!val || !val.statuses) continue;

        for (const st of val.statuses) {
          results.push({
            providerMessageId: st.id,
            recipientPhone: st.recipient_id ? `+${st.recipient_id}` : '',
            status: st.status,
            timestamp: st.timestamp ? new Date(parseInt(st.timestamp) * 1000).toISOString() : new Date().toISOString(),
            errorCode: st.errors?.[0]?.code,
            errorMessage: st.errors?.[0]?.title,
          });
        }
      }
    }

    return results;
  }

  private parseSingleMessage(msg: any, contactMap: Record<string, string>): NormalizedInboundMessage | null {
    const rawPhone = msg.from;
    const phone = rawPhone ? `+${rawPhone.replace(/\D/g, '')}` : '';
    const name = contactMap[rawPhone] || contactMap[msg.from] || 'Customer';
    const timestamp = msg.timestamp ? new Date(parseInt(msg.timestamp) * 1000).toISOString() : new Date().toISOString();

    const base: NormalizedInboundMessage = {
      providerMessageId: msg.id,
      senderPhone: phone,
      senderName: name,
      type: 'text',
      content: '',
      timestamp,
    };

    switch (msg.type) {
      case 'text':
        base.type = 'text';
        base.content = msg.text?.body || '';
        break;

      case 'image':
        base.type = 'image';
        base.content = msg.image?.caption || '📷 Photo';
        base.media = {
          id: msg.image?.id,
          mimeType: msg.image?.mime_type || 'image/jpeg',
          caption: msg.image?.caption,
        };
        break;

      case 'document':
        base.type = 'document';
        base.content = msg.document?.caption || msg.document?.filename || '📄 Document';
        base.media = {
          id: msg.document?.id,
          mimeType: msg.document?.mime_type || 'application/pdf',
          filename: msg.document?.filename || 'document.pdf',
          caption: msg.document?.caption,
        };
        break;

      case 'video':
        base.type = 'video';
        base.content = msg.video?.caption || '🎥 Video';
        base.media = {
          id: msg.video?.id,
          mimeType: msg.video?.mime_type || 'video/mp4',
          caption: msg.video?.caption,
        };
        break;

      case 'audio':
        base.type = 'audio';
        base.content = '🎵 Voice Message';
        base.media = {
          id: msg.audio?.id,
          mimeType: msg.audio?.mime_type || 'audio/ogg',
        };
        break;

      case 'location':
        base.type = 'location';
        base.content = `📍 Location: ${msg.location?.name || ''} ${msg.location?.address || ''}`.trim();
        base.location = {
          latitude: msg.location?.latitude,
          longitude: msg.location?.longitude,
          name: msg.location?.name,
          address: msg.location?.address,
        };
        break;

      case 'interactive':
        base.type = 'interactive';
        if (msg.interactive?.button_reply) {
          base.content = msg.interactive.button_reply.title || msg.interactive.button_reply.id;
        } else if (msg.interactive?.list_reply) {
          base.content = msg.interactive.list_reply.title || msg.interactive.list_reply.id;
        }
        break;

      case 'reaction':
        base.type = 'reaction';
        base.content = msg.reaction?.emoji || '👍';
        base.reaction = {
          emoji: msg.reaction?.emoji || '👍',
          targetMessageId: msg.reaction?.message_id,
        };
        break;

      default:
        base.type = 'text';
        base.content = `[Incoming ${msg.type || 'message'}]`;
    }

    return base;
  }
}
