import { Injectable } from '@nestjs/common';
import { AgentFunction } from '@nestjs/ai';
import { z } from 'zod';
import { TasksService } from '../../tasks/tasks.service.js';
import type { TaskDocument } from '../../tasks/schemas/task.schema.js';

export interface TaskSummary {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
}

function toSummary(task: TaskDocument): TaskSummary {
  return {
    id: String(task._id),
    title: task.title,
    description: task.description ?? null,
    completed: task.completed,
  };
}

@Injectable()
export class TaskTools {
  constructor(private readonly tasks: TasksService) {}

  @AgentFunction({
    name: 'list_tasks',
    description:
      'Lista as tarefas cadastradas, com filtro opcional por concluídas ou pendentes.',
    inputSchema: z.object({
      completed: z
        .boolean()
        .optional()
        .describe(
          'Se informado, filtra as tarefas concluídas (true) ou pendentes (false). Sem ele, lista todas.',
        ),
    }),
  })
  async listTasks({ completed }: { completed?: boolean }) {
    const tasks = await this.tasks.findAll();
    const filtered =
      typeof completed === 'boolean'
        ? tasks.filter((task) => task.completed === completed)
        : tasks;
    return { tasks: filtered.map(toSummary) };
  }

  @AgentFunction({
    name: 'get_task',
    description: 'Busca uma tarefa pelo id.',
    inputSchema: z.object({
      id: z
        .string()
        .describe('O id da tarefa (ObjectId do MongoDB, 24 caracteres hexadecimais)'),
    }),
  })
  async getTask({ id }: { id: string }) {
    const task = await this.tasks.findOne(id);
    return { task: toSummary(task) };
  }

  @AgentFunction({
    name: 'create_task',
    description: 'Cria uma nova tarefa.',
    inputSchema: z.object({
      title: z
        .string()
        .trim()
        .min(1)
        .max(200)
        .describe('O título da tarefa, como "Revisar o PR do Taskflow"'),
      description: z
        .string()
        .trim()
        .max(2000)
        .optional()
        .describe('Detalhes opcionais da tarefa'),
    }),
  })
  async createTask({
    title,
    description,
  }: {
    title: string;
    description?: string;
  }) {
    const task = await this.tasks.create({ title, description });
    return { task: toSummary(task) };
  }

  @AgentFunction({
    name: 'complete_task',
    description: 'Marca uma tarefa como concluída.',
    inputSchema: z.object({
      id: z
        .string()
        .describe('O id da tarefa (ObjectId do MongoDB, 24 caracteres hexadecimais)'),
    }),
  })
  async completeTask({ id }: { id: string }) {
    const task = await this.tasks.update(id, { completed: true });
    return { task: toSummary(task) };
  }

  @AgentFunction({
    name: 'delete_task',
    description: 'Remove uma tarefa.',
    inputSchema: z.object({
      id: z
        .string()
        .describe('O id da tarefa (ObjectId do MongoDB, 24 caracteres hexadecimais)'),
    }),
  })
  async deleteTask({ id }: { id: string }) {
    const task = await this.tasks.remove(id);
    return { task: toSummary(task) };
  }
}
