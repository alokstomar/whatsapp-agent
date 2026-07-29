import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('Health Diagnostics')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Get enterprise health diagnostics and latency metrics' })
  async getHealth() {
    const data = await this.healthService.getSystemHealth();
    return {
      message: 'System diagnostics operational',
      data,
    };
  }
}
