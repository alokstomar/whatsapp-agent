import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as crypto from 'crypto';
import { WebhookVerificationException } from '../exceptions';
import { WebhookReceivedEvent } from '../events';
import { WebhookProcessorService } from './webhook-processor.service';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);
  private readonly verifyToken: string;
  private readonly appSecret: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly processorService: WebhookProcessorService,
  ) {
    this.verifyToken = this.configService.get<string>('WHATSAPP_VERIFY_TOKEN', 'wa_agent_verify_token_2026');
    this.appSecret = this.configService.get<string>('WHATSAPP_APP_SECRET', 'wa_agent_app_secret_2026');
  }

  public verifyWebhookHandshake(mode?: string, token?: string, challenge?: string): string {
    this.logger.log(`Webhook Handshake Check — Mode: ${mode}, Token: ${token}`);

    if (mode === 'subscribe' && token === this.verifyToken) {
      this.logger.log('Webhook verification successful!');
      return challenge || 'OK';
    }

    throw new WebhookVerificationException('Invalid verification token or mode');
  }

  public validateSignature(rawPayload: string | Buffer, signatureHeader?: string): boolean {
    if (!signatureHeader || !this.appSecret) return true;

    try {
      const parts = signatureHeader.split('=');
      if (parts.length !== 2 || parts[0] !== 'sha256') return false;

      const expectedSignature = parts[1];
      const hmac = crypto.createHmac('sha256', this.appSecret);
      const computedSignature = hmac.update(rawPayload).digest('hex');

      return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(computedSignature));
    } catch (err: any) {
      this.logger.error(`Signature validation error: ${err.message}`);
      return false;
    }
  }

  public async processIncomingWebhook(payload: any, signature?: string): Promise<any> {
    this.logger.log('Incoming Meta WhatsApp Webhook received — Processing Pipeline Active');
    
    // Emit domain event for decoupling
    this.eventEmitter.emit(
      'whatsapp.webhook.received',
      new WebhookReceivedEvent('MetaCloudAPI', payload, signature || ''),
    );

    // Process messages, statuses, and updates idempotently
    const result = await this.processorService.processWebhook(payload);

    return {
      success: true,
      received: true,
      eventId: payload?.entry?.[0]?.id || `evt_${Date.now()}`,
      ...result,
    };
  }
}
