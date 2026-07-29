import { IsString, IsNotEmpty, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InteractiveButton {
  @ApiProperty({ example: 'reply' })
  @IsString()
  type: 'reply';

  @ApiProperty({ example: { id: 'btn_1', title: 'Confirm Attendance' } })
  reply: {
    id: string;
    title: string;
  };
}

export class SendInteractiveButtonsDto {
  @ApiProperty({ example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Please confirm your status:' })
  @IsString()
  @IsNotEmpty()
  bodyText: string;

  @ApiPropertyOptional({ example: 'Attendance System' })
  @IsString()
  @IsOptional()
  headerText?: string;

  @ApiPropertyOptional({ example: 'Acme Corp Automated HR' })
  @IsString()
  @IsOptional()
  footerText?: string;

  @ApiProperty({ type: [InteractiveButton] })
  @IsArray()
  buttons: InteractiveButton[];
}

export class SendListDto {
  @ApiProperty({ example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Select a department to contact:' })
  @IsString()
  @IsNotEmpty()
  bodyText: string;

  @ApiProperty({ example: 'Select Department' })
  @IsString()
  @IsNotEmpty()
  buttonText: string;

  @ApiProperty()
  @IsArray()
  sections: Array<{
    title: string;
    rows: Array<{
      id: string;
      title: string;
      description?: string;
    }>;
  }>;
}
