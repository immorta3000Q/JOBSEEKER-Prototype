import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { UsePipes, ValidationPipe, Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('ChatGateway');

  constructor(private readonly chatService: ChatService) {}

  /**
   * Simple authentication check on connection.
   * Expects 'x-user-id' in the handshake headers or query.
   */
  async handleConnection(client: Socket) {
    const userId = client.handshake.headers['x-user-id'] || client.handshake.query['userId'];
    
    if (!userId) {
      this.logger.warn(`Client connection rejected: Missing User ID`);
      client.disconnect();
      return;
    }

    this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() applicationId: string,
  ) {
    client.join(applicationId);
    this.logger.log(`Client ${client.id} joined room: ${applicationId}`);
    
    // Optionally emit a acknowledgement
    return { event: 'roomJoined', data: applicationId };
  }

  @UsePipes(new ValidationPipe())
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: SendMessageDto,
  ) {
    const userId = (client.handshake.headers['x-user-id'] || client.handshake.query['userId']) as string;
    
    this.logger.log(`Message received from ${userId} for room ${payload.applicationId}`);

    // 1. Save to DB
    const savedMessage = await this.chatService.saveMessage(
      payload.applicationId,
      userId,
      payload.content,
    );

    // 2. Broadcast to everyone in the room (including sender)
    this.server.to(payload.applicationId).emit('message', savedMessage);
    
    return savedMessage;
  }
}
