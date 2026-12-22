import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const user = {
    id: 'user-uuid',
    email: 'user@example.com',
    passwordHash: 'hash',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  function createAuthService(overrides?: {
    usersService?: Partial<UsersService>;
    jwtService?: Partial<JwtService>;
  }) {
    const usersService = {
      register: vi.fn().mockResolvedValue(user),
      findByEmail: vi.fn().mockResolvedValue(user),
      verifyPassword: vi.fn().mockResolvedValue(true),
      ...overrides?.usersService,
    } as unknown as UsersService;

    const jwtService = {
      sign: vi.fn().mockReturnValue('signed-jwt'),
      ...overrides?.jwtService,
    } as unknown as JwtService;

    return {
      authService: new AuthService(usersService, jwtService),
      usersService,
      jwtService,
    };
  }

  it('register creates user and signs JWT with sub, email, role', async () => {
    const { authService, usersService, jwtService } = createAuthService();

    const result = await authService.register({
      email: 'user@example.com',
      password: 'Secret1pass',
    });

    expect(usersService.register).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'Secret1pass',
    });
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    expect(result).toEqual({ user, accessToken: 'signed-jwt' });
  });

  it('login signs JWT when credentials are valid', async () => {
    const { authService, jwtService } = createAuthService();

    const result = await authService.login({
      email: 'user@example.com',
      password: 'Secret1pass',
    });

    expect(jwtService.sign).toHaveBeenCalled();
    expect(result.accessToken).toBe('signed-jwt');
  });

  it('login rejects unknown email', async () => {
    const { authService } = createAuthService({
      usersService: { findByEmail: vi.fn().mockResolvedValue(null) },
    });

    await expect(
      authService.login({ email: 'missing@example.com', password: 'Secret1pass' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('login rejects wrong password', async () => {
    const { authService } = createAuthService({
      usersService: { verifyPassword: vi.fn().mockResolvedValue(false) },
    });

    await expect(
      authService.login({ email: 'user@example.com', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});