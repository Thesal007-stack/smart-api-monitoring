import { describe, expect, it } from 'vitest';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { toUserObject } from './users.model.js';

describe('toUserObject', () => {
  it('never exposes passwordHash', () => {
    const gql = toUserObject({
      id: 'id-1',
      email: 'u@example.com',
      passwordHash: 'must-not-leak',
      role: UserRole.USER,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    expect(gql).toEqual({
      id: 'id-1',
      email: 'u@example.com',
      role: UserRole.USER,
    });
    expect(gql).not.toHaveProperty('passwordHash');
  });
});