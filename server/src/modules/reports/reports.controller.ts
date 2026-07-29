import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('export')
  @ApiOperation({ summary: 'Export operational data to Excel report' })
  async exportReport(@Query('type') type: string, @Query('range') range: string) {
    const data = await this.reportsService.getReportData(type, range);
    return {
      message: 'Excel report data formatted and streamed',
      data,
    };
  }
}
