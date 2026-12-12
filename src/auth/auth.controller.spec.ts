import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { Test } from '@nestjs/testing';
import {
  ConflictException,
  INestApplication,
  StandardSchemaValidationPipe,
  UnauthorizedException,
} from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

const user = { _id: '507f1f77bcf86cd799439011', email: 'ana@exemplo.com' };

describe('AuthController (HTTP)', () => {
  let app: INestApplication<App>;
  const service = {
    register: vi.fn(),
    login: vi.fn(),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: service }],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
    vi.clearAllMocks();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /auth/register creates a user', async () => {
    service.register.mockResolvedValue(user);

    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'ana@exemplo.com', password: 'senha123' })
      .expect(201);

    expect(res.body).toEqual(user);
    expect(service.register).toHaveBeenCalledWith({
      email: 'ana@exemplo.com',
      password: 'senha123',
    });
  });

  it('POST /auth/register returns 400 for an invalid email', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'nao-e-email', password: 'senha123' })
      .expect(400);
    expect(service.register).not.toHaveBeenCalled();
  });

  it('POST /auth/register returns 400 for a short password', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'ana@exemplo.com', password: 'curta' })
      .expect(400);
    expect(service.register).not.toHaveBeenCalled();
  });

  it('POST /auth/register returns 409 when the email already exists', async () => {
    service.register.mockRejectedValue(
      new ConflictException('Email already registered'),
    );

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'ana@exemplo.com', password: 'senha123' })
      .expect(409);
  });

  it('POST /auth/login returns an access token', async () => {
    service.login.mockResolvedValue({ access_token: 'token-jwt' });

    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@exemplo.com', password: 'senha123' })
      .expect(200);

    expect(res.body).toEqual({ access_token: 'token-jwt' });
  });

  it('POST /auth/login returns 400 without a password', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@exemplo.com' })
      .expect(400);
    expect(service.login).not.toHaveBeenCalled();
  });

  it('POST /auth/login returns 401 for invalid credentials', async () => {
    service.login.mockRejectedValue(
      new UnauthorizedException('Invalid credentials'),
    );

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@exemplo.com', password: 'errada123' })
      .expect(401);
  });
});
