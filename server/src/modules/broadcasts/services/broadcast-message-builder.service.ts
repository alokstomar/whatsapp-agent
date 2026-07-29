import { Injectable } from '@nestjs/common';
import { SendTextDto, SendTemplateDto, SendImageDto, SendDocumentDto } from '../../whatsapp/dto';

@Injectable()
export class BroadcastMessageBuilderService {
  public buildTextPayload(phone: string, resolvedMessage: string): SendTextDto {
    return {
      phone,
      message: resolvedMessage,
      previewUrl: true,
    };
  }

  public buildTemplatePayload(
    phone: string,
    templateName: string,
    languageCode: string = 'en_US',
    variables: string[] = [],
  ): SendTemplateDto {
    const isHelloWorld = templateName === 'hello_world';
    return {
      phone,
      templateName,
      languageCode: isHelloWorld ? 'en_US' : (languageCode || 'en'),
      components: (!isHelloWorld && variables.length > 0) ? [
        {
          type: 'body',
          parameters: variables.map((val) => ({ type: 'text', text: val })),
        },
      ] : [],
    };
  }

  public buildImagePayload(phone: string, imageUrl: string, caption?: string): SendImageDto {
    return {
      phone,
      imageUrl,
      caption,
    };
  }

  public buildDocumentPayload(phone: string, documentUrl: string, filename?: string, caption?: string): SendDocumentDto {
    return {
      phone,
      documentUrl,
      filename,
      caption,
    };
  }
}
