import { Injectable, Logger } from '@nestjs/common';
import { WebhookNormalizerService } from './webhook-normalizer.service';
import { ConversationsService } from '../../conversations/conversations.service';

@Injectable()
export class WebhookProcessorService {
  private readonly logger = new Logger(WebhookProcessorService.name);
  private readonly processedMessageIds = new Set<string>();

  constructor(
    private readonly normalizer: WebhookNormalizerService,
    private readonly conversationsService: ConversationsService,
  ) {}

  public async processWebhook(payload: any): Promise<{ processed: boolean; messageCount: number; statusCount: number }> {
    const messages = this.normalizer.normalizeMessages(payload);
    const statuses = this.normalizer.normalizeStatuses(payload);

    let processedCount = 0;

    // 1. Process Inbound Messages (with Idempotency Protection)
    for (const msg of messages) {
      if (this.processedMessageIds.has(msg.providerMessageId)) {
        this.logger.warn(`Duplicate webhook message ID '${msg.providerMessageId}' ignored (Idempotency Key)`);
        continue;
      }

      this.processedMessageIds.add(msg.providerMessageId);
      // Keep memory bound
      if (this.processedMessageIds.size > 10000) {
        const first = this.processedMessageIds.values().next().value;
        if (first) this.processedMessageIds.delete(first);
      }

      this.logger.log(`Processing inbound WhatsApp message [${msg.providerMessageId}] from ${msg.senderPhone} (${msg.type})`);
      await this.conversationsService.handleInboundMessage(msg);
      processedCount++;
    }

    // 2. Process Delivery Status Updates
    for (const st of statuses) {
      this.logger.log(`Processing status update [${st.providerMessageId}]: ${st.status}`);
      await this.conversationsService.handleStatusUpdate(st);
    }

    return {
      processed: true,
      messageCount: processedCount,
      statusCount: statuses.length,
    };
  }
}
