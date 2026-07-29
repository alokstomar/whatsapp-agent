import { HttpStatus } from '@nestjs/common';
import { WhatsAppApiException } from './whatsapp-api.exception';

export class WebhookVerificationException extends WhatsAppApiException {
  constructor(reason: string) {
    super(`Webhook verification handshake failed: ${reason}`, HttpStatus.FORBIDDEN);
  }
}
