import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AutomationsService } from './automations.service';

@ApiTags('Automations')
@Controller('automations')
export class AutomationsController {
  constructor(private readonly automationsService: AutomationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all automation workflows with execution stats' })
  async getAutomations() {
    const data = await this.automationsService.getAllAutomations();
    return {
      message: 'Automations retrieved',
      data,
    };
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle automation workflow active/paused state' })
  async toggle(@Param('id') id: string) {
    const data = await this.automationsService.toggleAutomation(id);
    return {
      message: 'Automation toggled',
      data,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create new automation workflow' })
  async create(@Body() body: any) {
    const data = await this.automationsService.createAutomation(body);
    return {
      message: 'Automation created',
      data,
    };
  }
}
