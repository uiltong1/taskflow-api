import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

const taskId = '507f1f77bcf86cd799439011';

function createModelMock() {
  return {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  };
}

describe('TasksService', () => {
  let model: ReturnType<typeof createModelMock>;
  let service: TasksService;

  beforeEach(() => {
    model = createModelMock();
    service = new TasksService(model as never);
    vi.clearAllMocks();
  });

  it('create saves a task', async () => {
    const created = { _id: taskId, title: 'Estudar NestJS', completed: false };
    model.create.mockResolvedValue(created);

    const result = await service.create({ title: 'Estudar NestJS' });

    expect(model.create).toHaveBeenCalledWith({ title: 'Estudar NestJS' });
    expect(result).toBe(created);
  });

  it('findAll returns tasks newest first', async () => {
    const tasks = [{ _id: taskId, title: 'A' }];
    const exec = vi.fn().mockResolvedValue(tasks);
    const sort = vi.fn().mockReturnValue({ exec });
    model.find.mockReturnValue({ sort });

    const result = await service.findAll();

    expect(model.find).toHaveBeenCalled();
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(result).toBe(tasks);
  });

  it('findOne returns the task when it exists', async () => {
    const task = { _id: taskId, title: 'A' };
    model.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(task) });

    await expect(service.findOne(taskId)).resolves.toBe(task);
    expect(model.findById).toHaveBeenCalledWith(taskId);
  });

  it('findOne throws 404 when the task does not exist', async () => {
    model.findById.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

    await expect(service.findOne(taskId)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('update returns the updated task', async () => {
    const updated = { _id: taskId, title: 'B', completed: true };
    model.findByIdAndUpdate.mockReturnValue({
      exec: vi.fn().mockResolvedValue(updated),
    });

    const result = await service.update(taskId, { completed: true });

    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      taskId,
      { completed: true },
      { new: true },
    );
    expect(result).toBe(updated);
  });

  it('update throws 404 when the task does not exist', async () => {
    model.findByIdAndUpdate.mockReturnValue({
      exec: vi.fn().mockResolvedValue(null),
    });

    await expect(service.update(taskId, { completed: true })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('remove deletes and returns the task', async () => {
    const task = { _id: taskId, title: 'A' };
    model.findByIdAndDelete.mockReturnValue({
      exec: vi.fn().mockResolvedValue(task),
    });

    await expect(service.remove(taskId)).resolves.toBe(task);
    expect(model.findByIdAndDelete).toHaveBeenCalledWith(taskId);
  });

  it('remove throws 404 when the task does not exist', async () => {
    model.findByIdAndDelete.mockReturnValue({
      exec: vi.fn().mockResolvedValue(null),
    });

    await expect(service.remove(taskId)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
