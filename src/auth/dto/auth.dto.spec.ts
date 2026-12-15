import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth.dto.js';

describe('Auth DTO schemas', () => {
  it('registerSchema accepts a valid email and password', () => {
    const result = registerSchema.safeParse({
      email: 'ana@exemplo.com',
      password: 'senha123',
    });

    expect(result.success).toBe(true);
  });

  it('registerSchema rejects an invalid email', () => {
    const result = registerSchema.safeParse({
      email: 'nao-e-email',
      password: 'senha123',
    });

    expect(result.success).toBe(false);
  });

  it('registerSchema rejects a password shorter than 8 characters', () => {
    const result = registerSchema.safeParse({
      email: 'ana@exemplo.com',
      password: 'curta',
    });

    expect(result.success).toBe(false);
  });

  it('loginSchema rejects a missing password', () => {
    const result = loginSchema.safeParse({ email: 'ana@exemplo.com' });

    expect(result.success).toBe(false);
  });

  it('loginSchema rejects an invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'ana',
      password: 'senha123',
    });

    expect(result.success).toBe(false);
  });
});
