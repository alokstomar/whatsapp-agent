import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';

@ApiTags('AI Engine')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('analyze/:conversationId')
  @ApiOperation({ summary: 'Get AI analysis, summary, tone-shifted replies & sentiment' })
  async analyze(@Param('conversationId') conversationId: string) {
    const data = await this.aiService.getAnalysis(conversationId);
    return {
      message: 'AI analysis generated',
      data,
    };
  }

  @Post('rewrite')
  @ApiOperation({ summary: 'Rewrite message text into selected tone' })
  async rewrite(@Body() body: { text: string; tone: string }) {
    const data = await this.aiService.rewriteMessage(body.text, body.tone);
    return {
      message: 'Message rewritten',
      data,
    };
  }
}
