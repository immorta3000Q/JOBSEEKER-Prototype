import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class ExecuteCodeDto {
  @IsString()
  @IsNotEmpty()
  source_code: string;

  @IsNumber()
  @IsNotEmpty()
  language_id: number;

  @IsString()
  @IsOptional()
  version?: string;
}
