import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendBroadcastDto {
  @ApiPropertyOptional({ example: 'Q3 Sales Target Reminder' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'Hello {{name}}, please submit your {{department}} sales targets.' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ example: ['emp_001', 'emp_002'] })
  @IsArray()
  recipientIds: string[];

  @ApiPropertyOptional({ example: 'tpl_002' })
  @IsString()
  @IsOptional()
  templateId?: string;

  @ApiPropertyOptional({ example: 'en' })
  @IsString()
  @IsOptional()
  language?: string;

  @ApiPropertyOptional({ example: ['att_01'] })
  @IsArray()
  @IsOptional()
  attachmentIds?: string[];
}

export class UpdateDraftDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  message?: string;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  recipientIds?: string[];
}

export class ScheduleBroadcastDto {
  @ApiProperty({ example: '2026-08-01T09:00:00.000Z' })
  @IsString()
  @IsNotEmpty()
  scheduledAt: string;

  @ApiPropertyOptional({ example: 'INTERVAL' })
  @IsString()
  @IsOptional()
  schedulerType?: 'INTERVAL' | 'MANUAL' | 'FOLLOW_UP';

  @ApiPropertyOptional()
  @IsOptional()
  scheduleConfig?: any;
}
