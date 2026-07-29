import { HttpStatus } from '@nestjs/common';
import { WhatsAppApiException } from './whatsapp-api.exception';

export class ProviderUnavailableException extends WhatsAppApiException {
  constructor(providerName: string, reason?: string) {
    super(
      `WhatsApp Provider '${providerName}' is currently unavailable.${reason ? ` Reason: ${reason}` : ''}`,
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}
