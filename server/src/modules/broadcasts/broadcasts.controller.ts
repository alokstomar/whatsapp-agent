import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BroadcastsService } from './broadcasts.service';

@ApiTags('Broadcasts')
@Controller('broadcasts')
export class BroadcastsController {
  constructor(private readonly broadcastsService: BroadcastsService) {}

  @Get()
  @ApiOperation({ summary: 'Get broadcast history log' })
  async getBroadcasts() {
    const data = await this.broadcastsService.getAllBroadcasts();
    return {
      message: 'Broadcasts retrieved',
      data,
    };
  }

  @Post('send')
  @ApiOperation({ summary: 'Dispatch mass broadcast campaign' })
  async send(@Body() body: any) {
    const data = await this.broadcastsService.sendBroadcast(body);
    return {
      message: 'Broadcast campaign queued for delivery',
      data,
    };
  }
}
