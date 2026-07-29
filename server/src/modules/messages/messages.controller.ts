import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MessagesService } from './messages.service';

@ApiTags('Messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  @ApiOperation({ summary: 'Get thread messages by conversation ID query or all' })
  async getMessagesByQuery(@Query('conversationId') conversationId: string) {
    const data = conversationId
      ? await this.messagesService.getMessagesByConversationId(conversationId)
      : [];
    return {
      message: 'Messages retrieved',
      data,
    };
  }

  @Get(':conversationId')
  @ApiOperation({ summary: 'Get thread messages by conversation ID param' })
  async getMessagesByParam(@Param('conversationId') conversationId: string) {
    const data = await this.messagesService.getMessagesByConversationId(conversationId);
    return {
      message: 'Messages retrieved',
      data,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Send outgoing message from Boss to Employee via Meta API Pipeline' })
  async sendMessage(@Body() body: { conversationId: string; text: string }) {
    const data = await this.messagesService.sendBossMessage(body.conversationId, body.text);
    return {
      message: 'Message queued and dispatched',
      data,
    };
  }

  @Post(':id/reactions')
  @ApiOperation({ summary: 'Add emoji reaction to message' })
  async addReaction(@Param('id') id: string, @Body('emoji') emoji: string) {
    const data = await this.messagesService.addReaction(id, emoji);
    return {
      message: 'Reaction added',
      data,
    };
  }
}
