import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBroadcastDto {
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
