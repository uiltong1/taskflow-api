import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { Test } from '@nestjs/testing';
import {
  INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { JwtStrategy } from '../auth/jwt.strategy.js';

process.env.JWT_SECRET = 'test-secret';

describe('AiController (HTTP)', () => {
  let app: INestApplication<App>;
  let jwtService: JwtService;
  const service = {
    chat: vi.fn(),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        PassportModule,
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      controllers: [AiController],
      providers: [JwtStrategy, { provide: AiService, useValue: service }],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    jwtService = moduleRef.get(JwtService);
    await app.init();
    vi.clearAllMocks();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /ai/chat returns the assistant reply with a valid token', async () => {
    const token = jwtService.sign({ sub: '123', email: 'ana@exemplo.com' });
    service.chat.mockResolvedValue({
      reply: 'Você tem 1 tarefa pendente.',
      actions: [{ tool: 'list_tasks', summary: '1 tarefa(s) encontrada(s)' }],
    });

    const res = await request(app.getHttpServer())
      .post('/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'o que eu tenho pra hoje?' })
      .expect(200);

    expect(res.body).toEqual({
      reply: 'Você tem 1 tarefa pendente.',
      actions: [{ tool: 'list_tasks', summary: '1 tarefa(s) encontrada(s)' }],
    });
    expect(service.chat).toHaveBeenCalledWith({
      message: 'o que eu tenho pra hoje?',
    });
  });

  it('POST /ai/chat returns 401 without a token', async () => {
    await request(app.getHttpServer())
      .post('/ai/chat')
      .send({ message: 'o que eu tenho pra hoje?' })
      .expect(401);
    expect(service.chat).not.toHaveBeenCalled();
  });

  it('POST /ai/chat returns 401 with an invalid token', async () => {
    await request(app.getHttpServer())
      .post('/ai/chat')
      .set('Authorization', 'Bearer token-invalido')
      .send({ message: 'o que eu tenho pra hoje?' })
      .expect(401);
    expect(service.chat).not.toHaveBeenCalled();
  });

  it('POST /ai/chat returns 400 for an empty message', async () => {
    const token = jwtService.sign({ sub: '123', email: 'ana@exemplo.com' });

    await request(app.getHttpServer())
      .post('/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: '' })
      .expect(400);
    expect(service.chat).not.toHaveBeenCalled();
  });

  it('POST /ai/chat returns 400 for history with more than 10 items', async () => {
    const token = jwtService.sign({ sub: '123', email: 'ana@exemplo.com' });
    const history = Array.from({ length: 11 }, (_, i) => ({
      role: 'user',
      content: `mensagem ${i}`,
    }));

    await request(app.getHttpServer())
      .post('/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'oi', history })
      .expect(400);
    expect(service.chat).not.toHaveBeenCalled();
  });
});
