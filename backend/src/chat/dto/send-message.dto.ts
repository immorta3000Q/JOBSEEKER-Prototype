import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class SendMessageDto {
  @IsUUID()
  @IsNotEmpty()
  applicationId: string;

  @IsString()
  @IsNotEmpty()
  content: string;
}
