import { Module } from '@nestjs/common';
import { AiModule as NestAiModule } from '@nestjs/ai';
import { createOpenAI } from '@ai-sdk/openai';
import { TasksModule } from '../tasks/tasks.module.js';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { TaskTools } from './tools/task-tools.js';

@Module({
  imports: [
    TasksModule,
    NestAiModule.forRoot({
      models: {
        default: createOpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        })(process.env.OPENAI_MODEL ?? 'gpt-4o-mini'),
      },
      defaults: { timeout: '30s', retry: { attempts: 2 } },
    }),
  ],
  controllers: [AiController],
  providers: [AiService, TaskTools],
})
export class AiModule {}
