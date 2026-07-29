import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MediaUploadDto {
  @ApiProperty({ description: 'Buffer or file data path' })
  @IsNotEmpty()
  file: Buffer;

  @ApiProperty({ description: 'MIME type of media file', example: 'image/png' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiPropertyOptional({ description: 'Original filename', example: 'catalog.pdf' })
  @IsString()
  @IsOptional()
  filename?: string;
}
