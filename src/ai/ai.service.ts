import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { AiService as NestAiService } from '@nestjs/ai';
import type { AiToolResult } from '@nestjs/ai';
import type { ModelMessage } from 'ai';
import type { ChatDto } from './dto/ai.dto.js';
import type { TaskSummary } from './tools/task-tools.js';

export interface AiAction {
  tool: string;
  summary: string;
}

export interface AiChatResponse {
  reply: string;
  actions: AiAction[];
}

const MAX_STEPS = 5;

const SYSTEM_PROMPT = [
  'Você é o assistente de tarefas do Taskflow, uma API de gerenciamento de tarefas.',
  'Responda sempre em português, de forma direta e breve.',
  'Use as ferramentas disponíveis para consultar, criar, concluir ou remover tarefas quando o usuário pedir.',
  'Nunca invente tarefas, ids ou conteúdos: se não encontrar uma tarefa, diga isso ao usuário.',
  'Depois de executar uma ação, resuma o que foi feito na resposta.',
].join(' ');

const FALLBACK_REPLY =
  'Executei as ações pedidas, mas não consegui formular a resposta final. Tente de novo com mais detalhes.';

function taskTitle(output: unknown): string | undefined {
  if (typeof output !== 'object' || output === null) {
    return undefined;
  }
  const task = (output as { task?: Partial<TaskSummary> }).task;
  return typeof task?.title === 'string' ? task.title : undefined;
}

function summarize(result: AiToolResult): string {
  if (result.error) {
    return `erro: ${result.error}`;
  }
  switch (result.toolName) {
    case 'list_tasks': {
      const output = result.output as { tasks?: unknown[] } | undefined;
      const count = output?.tasks?.length ?? 0;
      return count === 0
        ? 'nenhuma tarefa encontrada'
        : `${count} tarefa(s) encontrada(s)`;
    }
    case 'get_task': {
      const title = taskTitle(result.output);
      return title ? `tarefa "${title}" encontrada` : 'tarefa encontrada';
    }
    case 'create_task': {
      const title = taskTitle(result.output);
      return title ? `tarefa "${title}" criada` : 'tarefa criada';
    }
    case 'complete_task': {
      const title = taskTitle(result.output);
      return title ? `tarefa "${title}" concluída` : 'tarefa concluída';
    }
    case 'delete_task': {
      const title = taskTitle(result.output);
      return title ? `tarefa "${title}" removida` : 'tarefa removida';
    }
    default:
      return 'executada';
  }
}

@Injectable()
export class AiService {
  constructor(private readonly ai: NestAiService) {}

  async chat(dto: ChatDto): Promise<AiChatResponse> {
    if (!process.env.OPENAI_API_KEY) {
      throw new ServiceUnavailableException(
        'O assistente de IA não está configurado: defina OPENAI_API_KEY no ambiente.',
      );
    }

    const messages: ModelMessage[] = [
      ...(dto.history ?? []).map((item): ModelMessage =>
        item.role === 'user'
          ? { role: 'user', content: item.content }
          : { role: 'assistant', content: item.content },
      ),
      { role: 'user', content: dto.message },
    ];

    const result = await this.ai.generateText({
      label: 'ai-chat',
      instructions: SYSTEM_PROMPT,
      messages,
      tools: ['list_tasks', 'get_task', 'create_task', 'complete_task', 'delete_task'],
      maxSteps: MAX_STEPS,
    });

    const actions: AiAction[] = result.toolResults.map((toolResult) => ({
      tool: toolResult.toolName,
      summary: summarize(toolResult),
    }));

    return {
      reply: result.text.trim() ? result.text : FALLBACK_REPLY,
      actions,
    };
  }
}
