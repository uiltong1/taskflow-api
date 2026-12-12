import { describe, expect, it } from 'vitest';
import {
  createTaskSchema,
  taskIdSchema,
  updateTaskSchema,
} from './tasks.dto.js';

describe('task DTO schemas', () => {
  it('createTaskSchema accepts a minimal valid payload', () => {
    expect(createTaskSchema.parse({ title: 'Estudar NestJS' })).toEqual({
      title: 'Estudar NestJS',
    });
  });

  it('createTaskSchema rejects a missing or blank title', () => {
    expect(() => createTaskSchema.parse({})).toThrow();
    expect(() => createTaskSchema.parse({ title: '   ' })).toThrow();
  });

  it('updateTaskSchema accepts a partial payload', () => {
    expect(updateTaskSchema.parse({ completed: true })).toEqual({
      completed: true,
    });
  });

  it('updateTaskSchema rejects an empty payload', () => {
    expect(() => updateTaskSchema.parse({})).toThrow();
  });

  it('taskIdSchema accepts a 24-hex ObjectId and rejects anything else', () => {
    expect(taskIdSchema.parse('507f1f77bcf86cd799439011')).toBe(
      '507f1f77bcf86cd799439011',
    );
    expect(() => taskIdSchema.parse('not-an-id')).toThrow();
    expect(() => taskIdSchema.parse('507f1f77bcf86cd79943901')).toThrow();
  });
});
