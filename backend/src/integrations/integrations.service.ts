import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { CreateRoomDto } from './dto/create-room.dto';
import { ExecuteCodeDto } from './dto/execute-code.dto';

@Injectable()
export class IntegrationsService {
  constructor(
    private readonly httpService: HttpService,
    private readonly config: ConfigService,
  ) {}

  async generateVideoRoom(dto: CreateRoomDto) {
    const apiKey = this.config.get<string>('DAILY_API_KEY');

    // ── Demo Mode Fallback ────────────────────────────────────────────────
    if (!apiKey || apiKey === 'your-daily-key') {
      console.log('[Integrations] Daily.co Demo Mode: Returning simulated room');
      return {
        url: `https://demo.daily.co/${dto.name || 'mock-room-' + Date.now()}`,
        name: dto.name || 'mock-room',
        demo: true,
      };
    }

    // ── Real Mode ─────────────────────────────────────────────────────────
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          'https://api.daily.co/v1/rooms',
          {
            properties: {
              exp: dto.exp || Math.floor(Date.now() / 1000) + 3600, // 1 hour
            },
          },
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
          },
        ),
      );
      return { ...response.data, demo: false };
    } catch (error) {
      console.error('[Integrations] Daily.co Error:', error.response?.data || error.message);
      throw new InternalServerErrorException('Failed to create video room');
    }
  }

  async executeCode(dto: ExecuteCodeDto) {
    const apiKey = this.config.get<string>('X_RAPIDAPI_KEY');
    const apiHost = 'judge0-extra-ce.p.rapidapi.com';

    // ── Demo Mode Fallback ────────────────────────────────────────────────
    if (!apiKey || apiKey === 'your-rapidapi-key') {
      console.log('[Integrations] Judge0 Demo Mode: Simulating execution');
      let stdout = 'Demo Output: Logic tests passed.\n';
      if (dto.source_code.includes('console.log') || dto.source_code.includes('print')) {
        const matches = dto.source_code.match(/(?:console\.log|print)\(['"](.+)['"]\)/);
        if (matches) stdout = matches[1] + '\n';
      }
      return {
        stdout: Buffer.from(stdout).toString('base64'),
        status: { id: 3, description: 'Accepted' },
        demo: true,
      };
    }

    // ── Real Mode (Judge0) ───────────────────────────────────────────────
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `https://${apiHost}/submissions?base64_encoded=true&wait=true&fields=*`,
          {
            source_code: Buffer.from(dto.source_code).toString('base64'),
            language_id: dto.language_id,
          },
          {
            headers: {
              'X-RapidAPI-Key': apiKey,
              'X-RapidAPI-Host': apiHost,
              'Content-Type': 'application/json',
            },
          },
        ),
      );
      return { ...response.data, demo: false };
    } catch (error) {
      console.error('[Integrations] Judge0 Error:', error.response?.data || error.message);
      throw new InternalServerErrorException('Code execution failed');
    }
  }
}
