import { Controller, Get, Patch, Post, Param, Query, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';

@ApiTags('Conversations')
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of conversations with filter and search' })
  async getConversations(@Query('filter') filter?: string, @Query('search') search?: string) {
    const data = await this.conversationsService.getConversations(filter, search);
    return {
      message: 'Conversations retrieved',
      data,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get conversation details by ID' })
  async getById(@Param('id') id: string) {
    const data = await this.conversationsService.getConversationById(id);
    return {
      message: 'Conversation details retrieved',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update conversation status or auto-reply toggle' })
  async update(@Param('id') id: string, @Body() body: any) {
    const data = await this.conversationsService.updateConversation(id, body);
    return {
      message: 'Conversation updated',
      data,
    };
  }

  @Post(':id/notes')
  @ApiOperation({ summary: 'Add a private boss note to conversation' })
  async addNote(@Param('id') id: string, @Body('text') text: string) {
    const data = await this.conversationsService.addNote(id, text);
    return {
      message: 'Note saved',
      data,
    };
  }
}
