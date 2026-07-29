import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { WHATSAPP_PROVIDER_TOKEN } from './constants/whatsapp.constants';
import { MetaCloudProvider } from './providers/meta-cloud.provider';
import { WhatsAppService } from './whatsapp.service';
import { WhatsappController } from './whatsapp.controller';
import { WebhookService } from './webhooks/webhook.service';
import { WebhookController } from './webhooks/webhook.controller';
import { WebhookNormalizerService } from './webhooks/webhook-normalizer.service';
import { WebhookProcessorService } from './webhooks/webhook-processor.service';
import { ConversationsModule } from '../conversations/conversations.module';

@Module({
  imports: [
    ConfigModule,
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 3,
    }),
    ConversationsModule,
  ],
  controllers: [WhatsappController, WebhookController],
  providers: [
    {
      provide: WHATSAPP_PROVIDER_TOKEN,
      useClass: MetaCloudProvider,
    },
    WhatsAppService,
    WebhookService,
    WebhookNormalizerService,
    WebhookProcessorService,
  ],
  exports: [WhatsAppService, WHATSAPP_PROVIDER_TOKEN, WebhookService, WebhookNormalizerService, WebhookProcessorService],
})
export class WhatsappModule {}
