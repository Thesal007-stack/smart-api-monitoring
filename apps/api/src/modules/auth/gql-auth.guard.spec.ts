import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { describe, expect, it, vi } from 'vitest';
import { GqlAuthGuard } from './gql-auth.guard.js';

describe('GqlAuthGuard', () => {
  it('getRequest returns HTTP req from GraphQL context', () => {
    const req = { headers: { authorization: 'Bearer token' } };
    const gqlCtx = { getContext: () => ({ req }) };
    vi.spyOn(GqlExecutionContext, 'create').mockReturnValue(
      gqlCtx as ReturnType<typeof GqlExecutionContext.create>,
    );

    const guard = new GqlAuthGuard();
    expect(guard.getRequest({} as ExecutionContext)).toBe(req);
  });

  it('handleRequest throws when user is absent', () => {
    const guard = new GqlAuthGuard();
    expect(() => guard.handleRequest(undefined, false, undefined, {} as ExecutionContext)).toThrow(
      UnauthorizedException,
    );
  });
});