import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { UsersService } from '../users/users.service.js';
import { JwtStrategy } from './jwt.strategy.js';

describe('JwtStrategy', () => {
  const user = {
    id: 'user-uuid',
    email: 'user@example.com',
    passwordHash: 'hash',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  function createStrategy(findById: UsersService['findById']) {
    const config = {
      getOrThrow: vi.fn().mockReturnValue('test-secret'),
    } as unknown as ConfigService;
    const usersService = { findById } as unknown as UsersService;
    return new JwtStrategy(config, usersService);
  }

  it('validate returns user for payload sub', async () => {
    const strategy = createStrategy(vi.fn().mockResolvedValue(user));
    await expect(
      strategy.validate({ sub: user.id, email: user.email, role: user.role }),
    ).resolves.toBe(user);
  });

  it('validate rejects missing user', async () => {
    const strategy = createStrategy(vi.fn().mockResolvedValue(null));
    await expect(
      strategy.validate({ sub: 'gone', email: 'x@y.com', role: UserRole.USER }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});