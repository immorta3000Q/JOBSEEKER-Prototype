import { Controller, Post, Body, Headers, UnauthorizedException } from '@nestjs/common';
import { IntegrationsService } from './integrations.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { ExecuteCodeDto } from './dto/execute-code.dto';

@Controller('integrations')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  /**
   * Simple security placeholder. 
   * In a production app, this would be replaced by a JWT AuthGuard.
   */
  private validateAuth(userId: string) {
    if (!userId) {
      throw new UnauthorizedException('Authentication required to access third-party integrations');
    }
  }

  @Post('daily/room')
  createRoom(@Body() dto: CreateRoomDto, @Headers('x-user-id') userId: string) {
    this.validateAuth(userId);
    return this.integrationsService.generateVideoRoom(dto);
  }

  @Post('code/execute')
  executeCode(@Body() dto: ExecuteCodeDto, @Headers('x-user-id') userId: string) {
    this.validateAuth(userId);
    return this.integrationsService.executeCode(dto);
  }
}
