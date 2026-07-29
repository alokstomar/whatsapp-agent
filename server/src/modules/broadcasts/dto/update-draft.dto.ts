import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDraftDto {
  @ApiPropertyOptional({ description: 'Campaign name' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Broadcast message body' })
  @IsString()
  @IsOptional()
  message?: string;

  @ApiPropertyOptional({ description: 'Selected employee recipient IDs' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  recipientIds?: string[];
}
