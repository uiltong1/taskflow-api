import { ServiceUnavailableException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { Test, type TestingModule } from '@nestjs/testing';
import { AiModule as NestAiModule } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { AiService } from './ai.service.js';
import { TaskTools } from './tools/task-tools.js';
import { TasksService } from '../tasks/tasks.service.js';

const taskId = '507f1f77bcf86cd799439011';
const pendingTask = {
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

const originalApiKey = process.env.OPENAI_API_KEY;

describe('AiService', () => {
  let tasksService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    process.env.OPENAI_API_KEY = 'test-key';
    tasksService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };
    vi.clearAllMocks();
  });

  afterEach(() => {
    if (originalApiKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalApiKey;
    }
  });

  async function createService(fake: FakeModel): Promise<{
    service: AiService;
    moduleRef: TestingModule;
  }> {
    const moduleRef = await Test.createTestingModule({
      imports: [NestAiModule.forRoot({ models: { default: fake } })],
      providers: [
        AiService,
        TaskTools,
        { provide: TasksService, useValue: tasksService },
      ],
    }).compile();
    return { service: moduleRef.get(AiService), moduleRef };
  }

  it('lists tasks through the list_tasks tool', async () => {
    const fake = new FakeModel([
      { toolCalls: [{ name: 'list_tasks', input: { completed: false } }] },
      'Você tem 1 tarefa pendente: Revisar o PR.',
    ]);
    tasksService.findAll.mockResolvedValue([pendingTask, doneTask]);
    const { service, moduleRef } = await createService(fake);

    const result = await service.chat({ message: 'quais tarefas eu ainda não concluí?' });

    expect(result.reply).toBe('Você tem 1 tarefa pendente: Revisar o PR.');
    expect(result.actions).toEqual([
      { tool: 'list_tasks', summary: '1 tarefa(s) encontrada(s)' },
    ]);
    expect(tasksService.findAll).toHaveBeenCalled();
    expect(fake.lastCall?.instructions).toContain('Taskflow');
    expect(fake.lastCall?.lastUserMessage).toBe(
      'quais tarefas eu ainda não concluí?',
    );
    await moduleRef.close();
  });

  it('creates a task through the create_task tool', async () => {
    const fake = new FakeModel([
      { toolCalls: [{ name: 'create_task', input: { title: 'Revisar o PR' } }] },
      'Tarefa criada: Revisar o PR.',
    ]);
    tasksService.create.mockResolvedValue(pendingTask);
    const { service, moduleRef } = await createService(fake);

    const result = await service.chat({
      message: 'cria uma tarefa pra revisar o PR',
    });

    expect(tasksService.create).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Revisar o PR' }),
    );
    expect(result.reply).toBe('Tarefa criada: Revisar o PR.');
    expect(result.actions).toEqual([
      { tool: 'create_task', summary: 'tarefa "Revisar o PR" criada' },
    ]);
    await moduleRef.close();
  });

  it('completes a task through the complete_task tool', async () => {
    const fake = new FakeModel([
      { toolCalls: [{ name: 'complete_task', input: { id: taskId } }] },
      'Tarefa concluída: Revisar o PR.',
    ]);
    tasksService.update.mockResolvedValue({ ...pendingTask, completed: true });
    const { service, moduleRef } = await createService(fake);

    const result = await service.chat({ message: 'conclui a tarefa de revisar o PR' });

    expect(tasksService.update).toHaveBeenCalledWith(taskId, {
      completed: true,
    });
    expect(result.reply).toBe('Tarefa concluída: Revisar o PR.');
    expect(result.actions).toEqual([
      { tool: 'complete_task', summary: 'tarefa "Revisar o PR" concluída' },
    ]);
    await moduleRef.close();
  });

  it('passes the conversation history to the model', async () => {
    const fake = new FakeModel(['Você tem 1 tarefa pendente.']);
    const { service, moduleRef } = await createService(fake);

    await service.chat({
      message: 'e amanhã?',
      history: [{ role: 'user', content: 'o que eu tenho pra hoje?' }],
    });

    expect(fake.calls).toHaveLength(1);
    expect(fake.lastCall?.lastUserMessage).toBe('e amanhã?');
    await moduleRef.close();
  });

  it('stops after 5 tool steps and returns the fallback reply', async () => {
    const fake = new FakeModel([
      { toolCalls: [{ name: 'list_tasks', input: {} }] },
      { toolCalls: [{ name: 'list_tasks', input: {} }] },
      { toolCalls: [{ name: 'list_tasks', input: {} }] },
      { toolCalls: [{ name: 'list_tasks', input: {} }] },
      { toolCalls: [{ name: 'list_tasks', input: {} }] },
    ]);
    tasksService.findAll.mockResolvedValue([pendingTask]);
    const { service, moduleRef } = await createService(fake);

    const result = await service.chat({ message: 'lista, lista, lista' });

    expect(fake.calls).toHaveLength(5);
    expect(result.actions).toHaveLength(5);
    expect(result.actions[0]).toEqual({
      tool: 'list_tasks',
      summary: '1 tarefa(s) encontrada(s)',
    });
    expect(result.reply).toContain('não consegui formular a resposta final');
    await moduleRef.close();
  });

  it('throws 503 when OPENAI_API_KEY is not configured', async () => {
    delete process.env.OPENAI_API_KEY;
    const fake = new FakeModel(['nunca deve ser chamado']);
    const { service, moduleRef } = await createService(fake);

    await expect(
      service.chat({ message: 'oi' }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(fake.calls).toHaveLength(0);
    await moduleRef.close();
  });
});
