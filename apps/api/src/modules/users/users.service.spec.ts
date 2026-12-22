import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { UsersRepository } from '../../infrastructure/persistence/repositories/users.repository.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  const user = {
    id: 'uuid-1',
    email: 'a@example.com',
    passwordHash: '$2b$12$abcdefghijklmnopqrstuv', // fixture hash
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  function createService(overrides?: Partial<UsersRepository>) {
    const repository = {
      repository: {
        findOne: vi.fn(),
        save: vi.fn().mockImplementation((entity) => Promise.resolve({ ...user, ...entity })),
        create: vi.fn().mockImplementation((data) => ({ ...user, ...data })),
      },
      findByEmail: vi.fn(),
      ...overrides,
    } as unknown as UsersRepository;
    return { service: new UsersService(repository), repository };
  }

  it('findByEmail delegates to UsersRepository', async () => {
    const { service, repository } = createService();
    vi.mocked(repository.findByEmail).mockResolvedValue(user);
    await expect(service.findByEmail('a@example.com')).resolves.toBe(user);
    expect(repository.findByEmail).toHaveBeenCalledWith('a@example.com');
  });

  it('ensureEmailNotRegistered throws when email exists', async () => {
    const { service, repository } = createService();
    vi.mocked(repository.findByEmail).mockResolvedValue(user);
    await expect(service.ensureEmailNotRegistered('a@example.com')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('register bcrypt-hashes password before save', async () => {
    const { service, repository } = createService();
    vi.mocked(repository.findByEmail).mockResolvedValue(null);
    let savedHash = '';
    vi.mocked(repository.repository.save).mockImplementation(async (entity) => {
      savedHash = entity.passwordHash as string;
      return { ...user, ...entity };
    });

    await service.register({
      email: 'b@example.com',
      password: 'Secret1pass',
    });

    expect(savedHash).toMatch(/^\$2[aby]\$/);
    expect(savedHash).not.toBe('Secret1pass');
    expect(repository.repository.save).toHaveBeenCalled();
  });

  it('register always assigns USER role', async () => {
    const { service, repository } = createService();
    vi.mocked(repository.findByEmail).mockResolvedValue(null);
    let savedRole: UserRole | undefined;
    vi.mocked(repository.repository.save).mockImplementation(async (entity) => {
      savedRole = entity.role as UserRole;
      return { ...user, ...entity };
    });

    await service.register({ email: 'd@example.com', password: 'Secret1pass' });

    expect(savedRole).toBe(UserRole.USER);
  });

  it('verifyPassword checks bcrypt hash', async () => {
    const { service } = createService();
    const registered = await service.register({
      email: 'c@example.com',
      password: 'Another1pass',
    });
    await expect(service.verifyPassword(registered, 'Another1pass')).resolves.toBe(true);
    await expect(service.verifyPassword(registered, 'wrong')).resolves.toBe(false);
  });
});