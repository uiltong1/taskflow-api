import { describe, expect, it } from 'vitest';
import { chatSchema } from './ai.dto.js';

describe('chatSchema', () => {
  it('accepts a message without history', () => {
    expect(chatSchema.parse({ message: 'o que eu tenho pra hoje?' })).toEqual({
      message: 'o que eu tenho pra hoje?',
    });
  });

  it('accepts a message with history', () => {
    const parsed = chatSchema.parse({
      message: 'e amanhã?',
      history: [{ role: 'user', content: 'o que eu tenho pra hoje?' }],
    });
    expect(parsed.history).toHaveLength(1);
  });

  it('rejects an empty message', () => {
    expect(() => chatSchema.parse({ message: '' })).toThrow();
    expect(() => chatSchema.parse({ message: '   ' })).toThrow();
  });

  it('rejects a message over 2000 characters', () => {
    expect(() => chatSchema.parse({ message: 'a'.repeat(2001) })).toThrow();
  });

  it('rejects history with more than 10 items', () => {
    const history = Array.from({ length: 11 }, (_, i) => ({
      role: 'user' as const,
      content: `mensagem ${i}`,
    }));
    expect(() => chatSchema.parse({ message: 'oi', history })).toThrow();
  });

  it('rejects an invalid history role', () => {
    expect(() =>
      chatSchema.parse({
        message: 'oi',
        history: [{ role: 'system', content: 'x' }],
      }),
    ).toThrow();
  });

  it('rejects an empty history item', () => {
    expect(() =>
      chatSchema.parse({
        message: 'oi',
        history: [{ role: 'user', content: '' }],
      }),
    ).toThrow();
  });
});
