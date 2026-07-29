import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ScheduleBroadcastDto {
  @ApiProperty({ description: 'Scheduled execution timestamp (ISO 8601)' })
  @IsString()
  @IsNotEmpty()
  scheduledAt: string;

  @ApiProperty({ description: 'Scheduler type (ONEOFF or INTERVAL)' })
  @IsString()
  @IsOptional()
  schedulerType?: 'ONEOFF' | 'INTERVAL' | 'RECURRING';

  @ApiProperty({ description: 'Cron or interval configuration' })
  @IsOptional()
  scheduleConfig?: any;
}
