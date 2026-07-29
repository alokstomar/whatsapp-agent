import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendVideoDto {
  @ApiProperty({ description: 'Recipient phone number' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ description: 'Hosted Video URL' })
  @IsString()
  @IsOptional()
  videoUrl?: string;

  @ApiPropertyOptional({ description: 'Meta Media ID if pre-uploaded' })
  @IsString()
  @IsOptional()
  mediaId?: string;

  @ApiPropertyOptional({ description: 'Video caption' })
  @IsString()
  @IsOptional()
  caption?: string;
}
