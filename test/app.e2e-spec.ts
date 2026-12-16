import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// Use a dedicated database for e2e, dropped at the end of the run.
process.env.MONGODB_URI = 'mongodb://localhost:27017/taskflow-e2e';
process.env.JWT_SECRET = 'test-secret';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let connection: Connection;
  const email = `e2e-${Date.now()}@exemplo.com`;
  const password = 'senha123';
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
    connection = app.get(getConnectionToken());
  });

  afterAll(async () => {
    await connection.dropDatabase();
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('registers a user and logs in', async () => {
    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(201);

    expect(register.body.email).toBe(email);
    expect(register.body).not.toHaveProperty('password');

    // Duplicate email.
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(409);

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    expect(login.body.access_token).toBeDefined();
    token = login.body.access_token;

    // Wrong password.
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'errada123' })
      .expect(401);
  });

  it('protects /tasks with JWT', async () => {
    // No token.
    await request(app.getHttpServer()).get('/tasks').expect(401);

    // Invalid token.
    await request(app.getHttpServer())
      .get('/tasks')
      .set('Authorization', 'Bearer token-invalido')
      .expect(401);

    // Valid token.
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Estudar NestJS' })
      .expect(201);

    const listed = await request(app.getHttpServer())
      .get('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(
      listed.body.some((t: { _id: string }) => t._id === created.body._id),
    ).toBe(true);
  });

  it('protects /ai/chat with JWT', async () => {
    // No token.
    await request(app.getHttpServer())
      .post('/ai/chat')
      .send({ message: 'o que eu tenho pra hoje?' })
      .expect(401);

    // Invalid token.
    await request(app.getHttpServer())
      .post('/ai/chat')
      .set('Authorization', 'Bearer token-invalido')
      .send({ message: 'o que eu tenho pra hoje?' })
      .expect(401);
  });
});
