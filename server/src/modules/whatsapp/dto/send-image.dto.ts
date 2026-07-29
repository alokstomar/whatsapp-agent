import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendImageDto {
  @ApiProperty({ description: 'Recipient phone number', example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ description: 'Hosted Image URL' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Meta Media ID if pre-uploaded' })
  @IsString()
  @IsOptional()
  mediaId?: string;

  @ApiPropertyOptional({ description: 'Image caption text' })
  @IsString()
  @IsOptional()
  caption?: string;
}
