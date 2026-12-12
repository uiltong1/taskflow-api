import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';

const userId = '507f1f77bcf86cd799439011';

describe('AuthService', () => {
  let usersService: {
    create: ReturnType<typeof vi.fn>;
    findByEmail: ReturnType<typeof vi.fn>;
  };
  let jwtService: { signAsync: ReturnType<typeof vi.fn> };
  let service: AuthService;

  beforeEach(() => {
    usersService = { create: vi.fn(), findByEmail: vi.fn() };
    jwtService = { signAsync: vi.fn() };
    service = new AuthService(usersService as never, jwtService as never);
    vi.clearAllMocks();
  });

  it('register hashes the password and never returns the hash', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    usersService.create.mockResolvedValue({
      _id: userId,
      email: 'ana@exemplo.com',
      password: 'hash-qualquer',
    });

    const result = await service.register({
      email: 'ana@exemplo.com',
      password: 'senha123',
    });

    const saved = usersService.create.mock.calls[0][0];
    expect(saved.email).toBe('ana@exemplo.com');
    expect(saved.password).not.toBe('senha123');
    expect(await bcrypt.compare('senha123', saved.password)).toBe(true);
    expect(result).toEqual({ _id: userId, email: 'ana@exemplo.com' });
    expect(result).not.toHaveProperty('password');
  });

  it('register throws 409 when the email already exists', async () => {
    usersService.findByEmail.mockResolvedValue({
      _id: userId,
      email: 'ana@exemplo.com',
    });

    await expect(
      service.register({ email: 'ana@exemplo.com', password: 'senha123' }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(usersService.create).not.toHaveBeenCalled();
  });

  it('register throws 409 on a duplicate key error from the database', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    const duplicateError = Object.assign(new Error('duplicate key'), {
      code: 11000,
    });
    usersService.create.mockRejectedValue(duplicateError);

    await expect(
      service.register({ email: 'ana@exemplo.com', password: 'senha123' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('login returns an access token for valid credentials', async () => {
    const hash = await bcrypt.hash('senha123', 10);
    usersService.findByEmail.mockResolvedValue({
      _id: userId,
      email: 'ana@exemplo.com',
      password: hash,
    });
    jwtService.signAsync.mockResolvedValue('token-jwt');

    const result = await service.login({
      email: 'ana@exemplo.com',
      password: 'senha123',
    });

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: userId,
      email: 'ana@exemplo.com',
    });
    expect(result).toEqual({ access_token: 'token-jwt' });
  });

  it('login throws 401 for a wrong password', async () => {
    const hash = await bcrypt.hash('senha123', 10);
    usersService.findByEmail.mockResolvedValue({
      _id: userId,
      email: 'ana@exemplo.com',
      password: hash,
    });

    await expect(
      service.login({ email: 'ana@exemplo.com', password: 'errada123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('login throws 401 for an unknown email', async () => {
    usersService.findByEmail.mockResolvedValue(null);

    await expect(
      service.login({ email: 'ninguem@exemplo.com', password: 'senha123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });
});
