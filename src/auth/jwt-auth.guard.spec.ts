import {
  Controller,
  Get,
  INestApplication,
  UseGuards,
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import { describe, it, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { JwtStrategy } from './jwt.strategy.js';

process.env.JWT_SECRET = 'test-secret';

@Controller('protected')
class ProtectedController {
  @UseGuards(JwtAuthGuard)
  @Get()
  get() {
    return { ok: true };
  }
}

describe('JwtAuthGuard (HTTP)', () => {
  let app: INestApplication<App>;
  let jwtService: JwtService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        PassportModule,
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      controllers: [ProtectedController],
      providers: [JwtStrategy],
    }).compile();

    app = moduleRef.createNestApplication();
    jwtService = moduleRef.get(JwtService);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('allows a request with a valid Bearer token', async () => {
    const token = jwtService.sign({ sub: '123', email: 'ana@exemplo.com' });

    await request(app.getHttpServer())
      .get('/protected')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect({ ok: true });
  });

  it('returns 401 without a token', async () => {
    await request(app.getHttpServer()).get('/protected').expect(401);
  });

  it('returns 401 with an invalid token', async () => {
    await request(app.getHttpServer())
      .get('/protected')
      .set('Authorization', 'Bearer token-invalido')
      .expect(401);
  });

  it('returns 401 with a token signed with another secret', async () => {
    const otherJwt = new JwtService({ secret: 'outro-segredo' });
    const token = otherJwt.sign({ sub: '123', email: 'ana@exemplo.com' });

    await request(app.getHttpServer())
      .get('/protected')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });
});
