import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { Test } from '@nestjs/testing';
import {
  INestApplication,
  NotFoundException,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

const taskId = '507f1f77bcf86cd799439011';
const task = { _id: taskId, title: 'Estudar NestJS', completed: false };

describe('TasksController (HTTP)', () => {
  let app: INestApplication<App>;
  const service = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: service }],
    })
      // The guard itself is covered in jwt-auth.guard.spec.ts and in the
      // e2e test; here the service behaviour is under test.
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
    vi.clearAllMocks();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /tasks creates a task', async () => {
    service.create.mockResolvedValue(task);

    const res = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Estudar NestJS' })
      .expect(201);

    expect(res.body).toEqual(task);
    expect(service.create).toHaveBeenCalledWith({ title: 'Estudar NestJS' });
  });

  it('POST /tasks returns 400 without a title', async () => {
    await request(app.getHttpServer())
      .post('/tasks')
      .send({ description: 'sem titulo' })
      .expect(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it('GET /tasks lists tasks', async () => {
    service.findAll.mockResolvedValue([task]);

    const res = await request(app.getHttpServer()).get('/tasks').expect(200);

    expect(res.body).toEqual([task]);
  });

  it('GET /tasks/:id returns 400 for an invalid id', async () => {
    await request(app.getHttpServer()).get('/tasks/not-an-id').expect(400);
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('GET /tasks/:id returns 404 when the task does not exist', async () => {
    service.findOne.mockRejectedValue(
      new NotFoundException(`Task ${taskId} not found`),
    );

    await request(app.getHttpServer()).get(`/tasks/${taskId}`).expect(404);
  });

  it('PATCH /tasks/:id updates a task', async () => {
    service.update.mockResolvedValue({ ...task, completed: true });

    const res = await request(app.getHttpServer())
      .patch(`/tasks/${taskId}`)
      .send({ completed: true })
      .expect(200);

    expect(res.body.completed).toBe(true);
  });

  it('PATCH /tasks/:id returns 400 for an empty body', async () => {
    await request(app.getHttpServer())
      .patch(`/tasks/${taskId}`)
      .send({})
      .expect(400);
    expect(service.update).not.toHaveBeenCalled();
  });

  it('DELETE /tasks/:id removes a task', async () => {
    service.remove.mockResolvedValue(task);

    await request(app.getHttpServer()).delete(`/tasks/${taskId}`).expect(200);
    expect(service.remove).toHaveBeenCalledWith(taskId);
  });
});
