import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'title is required').max(200),
  description: z.string().trim().max(2000).optional(),
  completed: z.boolean().optional(),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'at least one field must be provided',
  });

export const taskIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'id must be a valid MongoDB ObjectId');

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
