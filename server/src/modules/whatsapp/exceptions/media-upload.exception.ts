import { HttpStatus } from '@nestjs/common';
import { WhatsAppApiException } from './whatsapp-api.exception';

export class MediaUploadException extends WhatsAppApiException {
  constructor(message: string, correlationId?: string) {
    super(`Media upload failed: ${message}`, HttpStatus.BAD_REQUEST, { correlationId });
  }
}
