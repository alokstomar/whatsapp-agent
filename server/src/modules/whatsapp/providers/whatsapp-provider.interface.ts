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
} from '../dto';
import {
  WhatsAppSentResponse,
  MetaMediaDownloadResponse,
  MetaMediaUploadResponse,
  MetaBusinessProfileResponse,
} from '../types';

export interface IWhatsAppProvider {
  sendText(dto: SendTextDto): Promise<WhatsAppSentResponse>;
  sendImage(dto: SendImageDto): Promise<WhatsAppSentResponse>;
  sendDocument(dto: SendDocumentDto): Promise<WhatsAppSentResponse>;
  sendAudio(dto: SendAudioDto): Promise<WhatsAppSentResponse>;
  sendVideo(dto: SendVideoDto): Promise<WhatsAppSentResponse>;
  sendTemplate(dto: SendTemplateDto): Promise<WhatsAppSentResponse>;
  sendLocation(dto: SendLocationDto): Promise<WhatsAppSentResponse>;
  sendContacts(dto: SendContactsDto): Promise<WhatsAppSentResponse>;
  sendInteractiveButtons(dto: SendInteractiveButtonsDto): Promise<WhatsAppSentResponse>;
  sendList(dto: SendListDto): Promise<WhatsAppSentResponse>;
  reply(dto: ReplyMessageDto): Promise<WhatsAppSentResponse>;
  markAsRead(messageId: string): Promise<{ success: boolean }>;
  downloadMedia(mediaId: string): Promise<MetaMediaDownloadResponse>;
  uploadMedia(dto: MediaUploadDto): Promise<MetaMediaUploadResponse>;
  getBusinessProfile(): Promise<MetaBusinessProfileResponse>;
  getProviderName(): string;
}
