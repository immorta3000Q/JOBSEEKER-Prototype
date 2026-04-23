import { IsString, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { JobStatus } from '@prisma/client';

export class CreateJobDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  hrId: string;

  @IsEnum(JobStatus)
  @IsOptional()
  status?: JobStatus;
}
