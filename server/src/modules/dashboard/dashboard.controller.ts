import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard Operations Center')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({ summary: 'Get unified AI Operations Command Center dashboard metrics' })
  async getDashboard() {
    const data = await this.dashboardService.getExecutiveDashboard();
    return {
      message: 'AI Operations Center data retrieved',
      data,
    };
  }
}
