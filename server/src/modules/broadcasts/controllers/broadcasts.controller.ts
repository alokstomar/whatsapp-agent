import { Controller, Get, Post, Put, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BroadcastsService } from '../services/broadcasts.service';
import { CreateBroadcastDto, SendBroadcastDto, UpdateDraftDto, ScheduleBroadcastDto } from '../dto';

@ApiTags('WhatsApp Broadcast Engine')
@Controller('broadcasts')
export class BroadcastsController {
  constructor(private readonly broadcastsService: BroadcastsService) {}

  @Get()
  @ApiOperation({ summary: 'Get broadcast history and campaign logs' })
  async getBroadcasts() {
    const data = await this.broadcastsService.getAllBroadcasts();
    return {
      message: 'Broadcasts retrieved',
      data,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new broadcast campaign draft' })
  async createBroadcast(@Body() dto: CreateBroadcastDto) {
    const data = await this.broadcastsService.createDraft(dto);
    return {
      message: 'Broadcast draft created successfully',
      data,
    };
  }

  @Post('send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dispatch mass broadcast campaign through WhatsApp Cloud API' })
  async send(@Body() dto: SendBroadcastDto) {
    const data = await this.broadcastsService.sendBroadcast(dto);
    return {
      message: 'Broadcast campaign queued and dispatching through WhatsApp Cloud API',
      data,
    };
  }

  @Put(':id/draft')
  @ApiOperation({ summary: 'Update an existing draft broadcast' })
  async updateDraft(@Param('id') id: string, @Body() dto: UpdateDraftDto) {
    const data = await this.broadcastsService.updateDraft(id, dto);
    return {
      message: 'Draft updated successfully',
      data,
    };
  }

  @Post(':id/schedule')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Schedule a broadcast for future execution' })
  async scheduleBroadcast(@Param('id') id: string, @Body() dto: ScheduleBroadcastDto) {
    const data = await this.broadcastsService.scheduleBroadcast(id, dto);
    return {
      message: 'Broadcast scheduled successfully',
      data,
    };
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a pending or scheduled broadcast' })
  async cancelBroadcast(@Param('id') id: string) {
    const data = await this.broadcastsService.cancelBroadcast(id);
    return {
      message: 'Broadcast cancelled',
      data,
    };
  }

  @Get(':id/status')
  @ApiOperation({ summary: 'Get broadcast execution status and delivery metrics' })
  async getStatus(@Param('id') id: string) {
    const data = await this.broadcastsService.getBroadcastStatus(id);
    return {
      message: 'Broadcast status retrieved',
      data,
    };
  }

  @Get(':id/recipients')
  @ApiOperation({ summary: 'Get recipient-level delivery logs for a broadcast' })
  async getRecipients(@Param('id') id: string) {
    const data = await this.broadcastsService.getRecipientStatuses(id);
    return {
      message: 'Recipient status logs retrieved',
      data,
    };
  }
}
