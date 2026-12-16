import { z } from 'zod';

export const chatHistoryItemSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1, 'content is required').max(2000),
});

export const chatSchema = z.object({
  message: z.string().trim().min(1, 'message is required').max(2000),
  history: z.array(chatHistoryItemSchema).max(10).optional(),
});

export type ChatDto = z.infer<typeof chatSchema>;
export type ChatHistoryItem = z.infer<typeof chatHistoryItemSchema>;
