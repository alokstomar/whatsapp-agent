import { HttpStatus } from '@nestjs/common';
import { WhatsAppApiException } from './whatsapp-api.exception';

export class TemplateNotFoundException extends WhatsAppApiException {
  constructor(templateName: string, language?: string) {
    super(
      `WhatsApp Template '${templateName}'${language ? ` (${language})` : ''} was not found or is unapproved on Meta Cloud API.`,
      HttpStatus.NOT_FOUND,
    );
  }
}
