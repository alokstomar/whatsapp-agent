import { Controller, Post, Get, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WhatsAppService } from './whatsapp.service';
import {
  TestMessageDto,
  SendTextDto,
  SendImageDto,
  SendDocumentDto,
  SendTemplateDto,
  SendInteractiveButtonsDto,
} from './dto';
import { WhatsAppSentResponse } from './types';

@ApiTags('Enterprise WhatsApp Gateway')
@Controller(['whatsapp', 'api/whatsapp'])
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsAppService) {}

  @Post('test')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Test endpoint to send a WhatsApp text message' })
  @ApiResponse({ status: 200, description: 'Test message sent successfully' })
  async sendTestMessage(@Body() dto: TestMessageDto): Promise<WhatsAppSentResponse> {
    return this.whatsappService.sendText({
      phone: dto.phone,
      message: dto.message,
    });
  }

  @Post('text')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send text message via WhatsApp Cloud API' })
  async sendText(@Body() dto: SendTextDto): Promise<WhatsAppSentResponse> {
    return this.whatsappService.sendText(dto);
  }

  @Post('image')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send image message' })
  async sendImage(@Body() dto: SendImageDto): Promise<WhatsAppSentResponse> {
    return this.whatsappService.sendImage(dto);
  }

  @Post('document')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send document / PDF message' })
  async sendDocument(@Body() dto: SendDocumentDto): Promise<WhatsAppSentResponse> {
    return this.whatsappService.sendDocument(dto);
  }

  @Post('template')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send approved WhatsApp template message' })
  async sendTemplate(@Body() dto: SendTemplateDto): Promise<WhatsAppSentResponse> {
    return this.whatsappService.sendTemplate(dto);
  }

  @Post('interactive/buttons')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send interactive button message' })
  async sendInteractiveButtons(@Body() dto: SendInteractiveButtonsDto): Promise<WhatsAppSentResponse> {
    return this.whatsappService.sendInteractiveButtons(dto);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get WhatsApp Business Profile details' })
  async getBusinessProfile() {
    return this.whatsappService.getBusinessProfile();
  }
}
