import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { chatSchema } from './dto/ai.dto.js';
import type { ChatDto } from './dto/ai.dto.js';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @HttpCode(200)
  chat(@Body({ schema: chatSchema }) body: ChatDto) {
    return this.aiService.chat(body);
  }
}
