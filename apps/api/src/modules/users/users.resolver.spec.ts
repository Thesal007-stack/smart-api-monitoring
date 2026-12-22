import { describe, expect, it } from 'vitest';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { toUserObject } from './users.model.js';
import { UsersResolver } from './users.resolver.js';

describe('UsersResolver', () => {
  const entity = {
    id: 'id-1',
    email: 'u@example.com',
    passwordHash: 'secret',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('me maps entity to GraphQL user without passwordHash', () => {
    const resolver = new UsersResolver();
    expect(resolver.me(entity)).toEqual(toUserObject(entity));
  });
});