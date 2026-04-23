import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  /**
   * Ensures a chat room exists for the given application.
   * If it doesn't exist, it creates one.
   */
  async ensureRoom(applicationId: string) {
    let room = await this.prisma.chatRoom.findUnique({
      where: { applicationId },
    });

    if (!room) {
      // Small verification that application exists
      const application = await this.prisma.application.findUnique({
        where: { id: applicationId },
      });
      if (!application) throw new NotFoundException('Application not found');

      room = await this.prisma.chatRoom.create({
        data: { applicationId },
      });
    }

    return room;
  }

  /**
   * Persists a message to the database.
   */
  async saveMessage(applicationId: string, senderId: string, content: string) {
    const room = await this.ensureRoom(applicationId);

    return this.prisma.chatMessage.create({
      data: {
        roomId: room.id,
        senderId,
        content,
      },
      include: {
        sender: {
          select: { fullName: true, role: true },
        },
      },
    });
  }

  /**
   * Retrieves message history for a specific application.
   */
  async getHistory(applicationId: string, limit: number = 50) {
    const room = await this.prisma.chatRoom.findUnique({
      where: { applicationId },
      include: {
        messages: {
          take: limit,
          orderBy: { sentAt: 'desc' },
          include: {
            sender: {
              select: { fullName: true, role: true },
            },
          },
        },
      },
    });

    if (!room) return [];
    
    // Sort ascending for UI
    return room.messages.reverse();
  }
}
