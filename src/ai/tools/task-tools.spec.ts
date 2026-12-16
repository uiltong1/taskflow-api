import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { TaskTools } from './task-tools.js';

const taskId = '507f1f77bcf86cd799439011';
const task = {
  _id: taskId,
  title: 'Revisar o PR',
  description: 'PR do JWT',
  completed: false,
};
const doneTask = {
  _id: '507f1f77bcf86cd799439012',
  title: 'Estudar NestJS',
  description: undefined,
  completed: true,
};

describe('TaskTools', () => {
  let tasksService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };
  let tools: TaskTools;

  beforeEach(() => {
    tasksService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };
    tools = new TaskTools(tasksService as never);
    vi.clearAllMocks();
  });

  it('listTasks returns all tasks as summaries', async () => {
    tasksService.findAll.mockResolvedValue([task, doneTask]);

    const result = await tools.listTasks({});

    expect(result).toEqual({
      tasks: [
        {
          id: taskId,
          title: 'Revisar o PR',
          description: 'PR do JWT',
          completed: false,
        },
        {
          id: '507f1f77bcf86cd799439012',
          title: 'Estudar NestJS',
          description: null,
          completed: true,
        },
      ],
    });
    expect(tasksService.findAll).toHaveBeenCalled();
  });

  it('listTasks filters by completed', async () => {
    tasksService.findAll.mockResolvedValue([task, doneTask]);

    const result = await tools.listTasks({ completed: true });

    expect(result.tasks).toHaveLength(1);
    expect(result.tasks[0].id).toBe('507f1f77bcf86cd799439012');
  });

  it('getTask returns one task', async () => {
    tasksService.findOne.mockResolvedValue(task);

    const result = await tools.getTask({ id: taskId });

    expect(result).toEqual({
      task: {
        id: taskId,
        title: 'Revisar o PR',
        description: 'PR do JWT',
        completed: false,
      },
    });
    expect(tasksService.findOne).toHaveBeenCalledWith(taskId);
  });

  it('getTask propagates the not-found error', async () => {
    tasksService.findOne.mockRejectedValue(
      new NotFoundException(`Task ${taskId} not found`),
    );

    await expect(tools.getTask({ id: taskId })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('createTask creates a task with title and description', async () => {
    tasksService.create.mockResolvedValue(task);

    const result = await tools.createTask({
      title: 'Revisar o PR',
      description: 'PR do JWT',
    });

    expect(tasksService.create).toHaveBeenCalledWith({
      title: 'Revisar o PR',
      description: 'PR do JWT',
    });
    expect(result.task.id).toBe(taskId);
  });

  it('completeTask marks a task as completed', async () => {
    tasksService.update.mockResolvedValue({ ...task, completed: true });

    const result = await tools.completeTask({ id: taskId });

    expect(tasksService.update).toHaveBeenCalledWith(taskId, {
      completed: true,
    });
    expect(result.task.completed).toBe(true);
  });

  it('deleteTask removes a task', async () => {
    tasksService.remove.mockResolvedValue(task);

    const result = await tools.deleteTask({ id: taskId });

    expect(tasksService.remove).toHaveBeenCalledWith(taskId);
    expect(result.task.id).toBe(taskId);
  });
});
