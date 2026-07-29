import { Injectable, Inject, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { WHATSAPP_PROVIDER_TOKEN } from './constants/whatsapp.constants';
import { IWhatsAppProvider } from './providers/whatsapp-provider.interface';
import { IWhatsAppService } from './interfaces/whatsapp-service.interface';
import {
  SendTextDto,
  SendImageDto,
  SendDocumentDto,
  SendAudioDto,
  SendVideoDto,
  SendTemplateDto,
  SendInteractiveButtonsDto,
  SendListDto,
  SendLocationDto,
  SendContactsDto,
  ReplyMessageDto,
  MediaUploadDto,
} from './dto';
import {
  WhatsAppSentResponse,
  MetaMediaDownloadResponse,
  MetaMediaUploadResponse,
  MetaBusinessProfileResponse,
} from './types';
import {
  MessageSentEvent,
  MessageFailedEvent,
  MediaUploadedEvent,
} from './events';

@Injectable()
export class WhatsAppService implements IWhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    @Inject(WHATSAPP_PROVIDER_TOKEN) private readonly provider: IWhatsAppProvider,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  public async sendText(dto: SendTextDto): Promise<WhatsAppSentResponse> {
    try {
      const res = await this.provider.sendText(dto);
      this.eventEmitter.emit(
        'whatsapp.message.sent',
        new MessageSentEvent(res.messageId, dto.phone, res.provider, res.timestamp),
      );
      return res;
    } catch (err: any) {
      this.eventEmitter.emit(
        'whatsapp.message.failed',
        new MessageFailedEvent('unknown', dto.phone, err.message, err.providerErrorCode),
      );
      throw err;
    }
  }

  public async sendImage(dto: SendImageDto): Promise<WhatsAppSentResponse> {
    try {
      const res = await this.provider.sendImage(dto);
      this.eventEmitter.emit(
        'whatsapp.message.sent',
        new MessageSentEvent(res.messageId, dto.phone, res.provider, res.timestamp),
      );
      return res;
    } catch (err: any) {
      this.eventEmitter.emit(
        'whatsapp.message.failed',
        new MessageFailedEvent('unknown', dto.phone, err.message, err.providerErrorCode),
      );
      throw err;
    }
  }

  public async sendDocument(dto: SendDocumentDto): Promise<WhatsAppSentResponse> {
    try {
      const res = await this.provider.sendDocument(dto);
      this.eventEmitter.emit(
        'whatsapp.message.sent',
        new MessageSentEvent(res.messageId, dto.phone, res.provider, res.timestamp),
      );
      return res;
    } catch (err: any) {
      this.eventEmitter.emit(
        'whatsapp.message.failed',
        new MessageFailedEvent('unknown', dto.phone, err.message, err.providerErrorCode),
      );
      throw err;
    }
  }

  public async sendAudio(dto: SendAudioDto): Promise<WhatsAppSentResponse> {
    return this.provider.sendAudio(dto);
  }

  public async sendVideo(dto: SendVideoDto): Promise<WhatsAppSentResponse> {
    return this.provider.sendVideo(dto);
  }

  public async sendTemplate(dto: SendTemplateDto): Promise<WhatsAppSentResponse> {
    try {
      const res = await this.provider.sendTemplate(dto);
      this.eventEmitter.emit(
        'whatsapp.message.sent',
        new MessageSentEvent(res.messageId, dto.phone, res.provider, res.timestamp),
      );
      return res;
    } catch (err: any) {
      this.eventEmitter.emit(
        'whatsapp.message.failed',
        new MessageFailedEvent('unknown', dto.phone, err.message, err.providerErrorCode),
      );
      throw err;
    }
  }

  public async sendLocation(dto: SendLocationDto): Promise<WhatsAppSentResponse> {
    return this.provider.sendLocation(dto);
  }

  public async sendContacts(dto: SendContactsDto): Promise<WhatsAppSentResponse> {
    return this.provider.sendContacts(dto);
  }

  public async sendInteractiveButtons(dto: SendInteractiveButtonsDto): Promise<WhatsAppSentResponse> {
    return this.provider.sendInteractiveButtons(dto);
  }

  public async sendList(dto: SendListDto): Promise<WhatsAppSentResponse> {
    return this.provider.sendList(dto);
  }

  public async reply(dto: ReplyMessageDto): Promise<WhatsAppSentResponse> {
    return this.provider.reply(dto);
  }

  public async markAsRead(messageId: string): Promise<{ success: boolean }> {
    return this.provider.markAsRead(messageId);
  }

  public async downloadMedia(mediaId: string): Promise<MetaMediaDownloadResponse> {
    return this.provider.downloadMedia(mediaId);
  }

  public async uploadMedia(dto: MediaUploadDto): Promise<MetaMediaUploadResponse> {
    const res = await this.provider.uploadMedia(dto);
    this.eventEmitter.emit(
      'whatsapp.media.uploaded',
      new MediaUploadedEvent(res.id, dto.mimeType, this.provider.getProviderName()),
    );
    return res;
  }

  public async getBusinessProfile(): Promise<MetaBusinessProfileResponse> {
    return this.provider.getBusinessProfile();
  }
}
