import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendAudioDto {
  @ApiProperty({ description: 'Recipient phone number' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ description: 'Hosted Audio URL' })
  @IsString()
  @IsOptional()
  audioUrl?: string;

  @ApiPropertyOptional({ description: 'Meta Media ID if pre-uploaded' })
  @IsString()
  @IsOptional()
  mediaId?: string;
}
