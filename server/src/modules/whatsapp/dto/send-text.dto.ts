import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendTextDto {
  @ApiProperty({ description: 'Recipient phone number in E.164 format', example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: 'Message body text', example: 'Hello from WhatsApp Agent' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({ description: 'Enable URL preview cards', example: true })
  @IsBoolean()
  @IsOptional()
  previewUrl?: boolean;
}
