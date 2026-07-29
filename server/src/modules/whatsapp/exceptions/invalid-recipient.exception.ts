import { HttpStatus } from '@nestjs/common';
import { WhatsAppApiException } from './whatsapp-api.exception';

export class InvalidRecipientException extends WhatsAppApiException {
  constructor(phone: string) {
    super(`Invalid phone number recipient format: '${phone}'. Must be E.164 format (e.g. +919876543210).`, HttpStatus.BAD_REQUEST);
  }
}
