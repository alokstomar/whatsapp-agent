import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReplayJobDto {
  @ApiProperty({ description: 'Outbox message or DLQ job ID to replay', example: 'out_1722254400' })
  @IsString()
  @IsNotEmpty()
  jobId: string;
}
