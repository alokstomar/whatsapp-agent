import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class WhatsappWebhookService {
  private processedEventIds = new Set<string>();

  constructor(private readonly eventEmitter: EventEmitter2) {}

  verifyWebhookToken(mode: string, token: string, challenge: string) {
    const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'wa_agent_verify_token_2026';
    if (mode === 'subscribe' && token === expectedToken) {
      return challenge;
    }
    throw new ForbiddenException('Webhook verify token mismatch');
  }

  async processIncomingWebhook(payload: any, signature: string) {
    // 1. Signature Check Simulation
    if (process.env.NODE_ENV === 'production' && !signature) {
      throw new BadRequestException('Missing X-Hub-Signature-256 header');
    }

    // 2. Idempotency Check (Redis/Set Event Deduplication)
    const eventId = payload?.entry?.[0]?.id || `evt_${Date.now()}`;
    if (this.processedEventIds.has(eventId)) {
      return { status: 'ignored', reason: 'Duplicate webhook event payload (Idempotency Lock)' };
    }
    this.processedEventIds.add(eventId);

    // 3. Extract Status Updates or Incoming Messages
    const changes = payload?.entry?.[0]?.changes?.[0]?.value;
    const statuses = changes?.statuses;
    const messageData = changes?.messages?.[0];

    if (statuses && Array.isArray(statuses)) {
      for (const st of statuses) {
        const wamid = st.id;
        const statusState = st.status; // 'sent' | 'delivered' | 'read' | 'failed'
        const recipient = st.recipient_id;
        const errors = st.errors;

        if (statusState === 'failed') {
          console.error(`[Meta Webhook] ❌ Delivery Failed for WAMID ${wamid} to ${recipient}:`, JSON.stringify(errors, null, 2));
        } else {
          console.log(`[Meta Webhook] 📬 Status Update for WAMID ${wamid} to ${recipient}: State = ${statusState.toUpperCase()}`);
        }
      }
    }

    if (messageData) {
      const incomingMessage = {
        metaMessageId: messageData.id,
        fromPhone: messageData.from,
        text: messageData.text?.body || '[Media Message]',
        timestamp: new Date().toISOString(),
      };

      // 4. Emit Domain Event to trigger AI & Automations
      this.eventEmitter.emit('employee.replied', incomingMessage);
    }

    return { status: 'processed', eventId };
  }
}
