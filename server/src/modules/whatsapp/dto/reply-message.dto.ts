import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReplyMessageDto {
  @ApiProperty({ description: 'Meta WAMID of message being replied to', example: 'wamid.HBgLMT...' })
  @IsString()
  @IsNotEmpty()
  contextMessageId: string;

  @ApiProperty({ description: 'Recipient phone number', example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: 'Reply text content', example: 'Thank you for your update.' })
  @IsString()
  @IsNotEmpty()
  message: string;
}
