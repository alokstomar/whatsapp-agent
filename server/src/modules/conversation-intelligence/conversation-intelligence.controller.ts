import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ConversationIntelligenceService } from './conversation-intelligence.service';

@ApiTags('Conversation Intelligence & AI Copilot')
@Controller('conversations')
export class ConversationIntelligenceController {
  constructor(private readonly intelligenceService: ConversationIntelligenceService) {}

  @Get(':id/intelligence')
  @ApiOperation({ summary: 'Get unified AI Copilot intelligence payload for a conversation' })
  async getIntelligence(@Param('id') id: string) {
    const data = await this.intelligenceService.getConversationIntelligence(id);
    return {
      message: 'Conversation intelligence generated',
      data,
    };
  }

  @Post(':id/rewrite')
  @ApiOperation({ summary: 'Smart rewrite composer draft text into selected style' })
  async rewrite(@Param('id') id: string, @Body() body: { text: string; style: string }) {
    const data = await this.intelligenceService.rewriteText(body.text, body.style);
    return {
      message: 'Draft rewritten successfully',
      data,
    };
  }
}
