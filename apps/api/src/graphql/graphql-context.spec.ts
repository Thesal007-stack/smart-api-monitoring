import { describe, expect, it } from 'vitest';
import {
  createGraphqlContext,
  isBearerAuthorizationHeader,
  readConnectionAuthorization,
} from './graphql-context.js';

describe('graphql-context', () => {
  it('createGraphqlContext passes through HTTP req/res', () => {
    const req = { headers: {} } as import('express').Request;
    const res = {} as import('express').Response;
    expect(createGraphqlContext({ req, res })).toEqual({ req, res });
  });

  it('createGraphqlContext maps connectionParams to a synthetic req', () => {
    const ctx = createGraphqlContext({
      connectionParams: { authorization: 'Bearer abc' },
    });
    expect(ctx.req.headers.authorization).toBe('Bearer abc');
    expect(ctx.res).toBeUndefined();
  });

  it('readConnectionAuthorization accepts Authorization casing', () => {
    expect(readConnectionAuthorization({ Authorization: 'Bearer x' })).toBe('Bearer x');
  });

  it('isBearerAuthorizationHeader validates Bearer prefix', () => {
    expect(isBearerAuthorizationHeader('Bearer tok')).toBe(true);
    expect(isBearerAuthorizationHeader('Basic x')).toBe(false);
  });
});