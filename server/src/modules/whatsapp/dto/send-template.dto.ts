import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TemplateComponentParameter {
  @ApiProperty({ example: 'text' })
  @IsString()
  type: 'text' | 'currency' | 'date_time' | 'image' | 'document' | 'video';

  @ApiPropertyOptional({ example: 'John Doe' })
  @IsString()
  @IsOptional()
  text?: string;
}

export class TemplateComponent {
  @ApiProperty({ example: 'body' })
  @IsString()
  type: 'header' | 'body' | 'button';

  @ApiPropertyOptional({ type: [TemplateComponentParameter] })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => TemplateComponentParameter)
  parameters?: TemplateComponentParameter[];
}

export class SendTemplateDto {
  @ApiProperty({ description: 'Recipient phone number', example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: 'Template name in WhatsApp Manager', example: 'daily_attendance_nudge' })
  @IsString()
  @IsNotEmpty()
  templateName: string;

  @ApiProperty({ description: 'Language code (e.g. en_US, hi, en)', example: 'en_US' })
  @IsString()
  @IsNotEmpty()
  languageCode: string;

  @ApiPropertyOptional({ type: [TemplateComponent] })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => TemplateComponent)
  components?: TemplateComponent[];
}
