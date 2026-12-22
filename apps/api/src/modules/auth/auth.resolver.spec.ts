import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { AuthResolver } from './auth.resolver.js';
import { AuthService } from './auth.service.js';

describe('AuthResolver', () => {
  const user = {
    id: 'user-uuid',
    email: 'user@example.com',
    passwordHash: 'hash',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('register delegates to AuthService and omits passwordHash', async () => {
    const authService = {
      register: vi.fn().mockResolvedValue({ user, accessToken: 'jwt' }),
      login: vi.fn(),
    } as unknown as AuthService;
    const resolver = new AuthResolver(authService);

    const payload = await resolver.register('user@example.com', 'Secret1pass');

    expect(authService.register).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'Secret1pass',
    });
    expect(payload).toEqual({
      accessToken: 'jwt',
      user: { id: user.id, email: user.email, role: user.role },
    });
    expect(payload.user).not.toHaveProperty('passwordHash');
  });

  it('login delegates to AuthService', async () => {
    const authService = {
      register: vi.fn(),
      login: vi.fn().mockResolvedValue({ user, accessToken: 'jwt' }),
    } as unknown as AuthService;
    const resolver = new AuthResolver(authService);

    const payload = await resolver.login('user@example.com', 'Secret1pass');

    expect(authService.login).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'Secret1pass',
    });
    expect(payload.accessToken).toBe('jwt');
  });
});