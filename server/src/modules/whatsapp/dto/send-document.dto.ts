import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendDocumentDto {
  @ApiProperty({ description: 'Recipient phone number', example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ description: 'Hosted Document URL' })
  @IsString()
  @IsOptional()
  documentUrl?: string;

  @ApiPropertyOptional({ description: 'Meta Media ID if pre-uploaded' })
  @IsString()
  @IsOptional()
  mediaId?: string;

  @ApiPropertyOptional({ description: 'Document filename with extension' })
  @IsString()
  @IsOptional()
  filename?: string;

  @ApiPropertyOptional({ description: 'Document caption text' })
  @IsString()
  @IsOptional()
  caption?: string;
}
