import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TestMessageDto {
  @ApiProperty({ description: 'Recipient phone number in E.164 format', example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: 'Test message content', example: 'Hello from WhatsApp Agent' })
  @IsString()
  @IsNotEmpty()
  message: string;
}
