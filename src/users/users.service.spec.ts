import { describe, expect, it, vi, beforeEach } from 'vitest';
import { UsersService } from './users.service.js';

function createModelMock() {
  return {
    create: vi.fn(),
    findOne: vi.fn(),
  };
}

describe('UsersService', () => {
  let model: ReturnType<typeof createModelMock>;
  let service: UsersService;

  beforeEach(() => {
    model = createModelMock();
    service = new UsersService(model as never);
    vi.clearAllMocks();
  });

  it('create saves a user', async () => {
    const created = { _id: '507f1f77bcf86cd799439011', email: 'ana@exemplo.com' };
    model.create.mockResolvedValue(created);

    const result = await service.create({
      email: 'ana@exemplo.com',
      password: 'hash',
    });

    expect(model.create).toHaveBeenCalledWith({
      email: 'ana@exemplo.com',
      password: 'hash',
    });
    expect(result).toBe(created);
  });

  it('findByEmail returns the user when it exists', async () => {
    const user = { _id: '507f1f77bcf86cd799439011', email: 'ana@exemplo.com' };
    model.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(user) });

    await expect(service.findByEmail('ana@exemplo.com')).resolves.toBe(user);
    expect(model.findOne).toHaveBeenCalledWith({ email: 'ana@exemplo.com' });
  });

  it('findByEmail returns null when the user does not exist', async () => {
    model.findOne.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

    await expect(service.findByEmail('ninguem@exemplo.com')).resolves.toBe(
      null,
    );
  });
});
