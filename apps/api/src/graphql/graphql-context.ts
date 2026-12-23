import type { Request, Response } from 'express';

export type GraphqlContext = {
  req: Request & { user?: unknown };
  res?: Response;
};

type ApolloContextInput = {
  req?: Request;
  res?: Response;
  connectionParams?: Record<string, unknown>;
};

/** Builds GraphQL context for HTTP (`req`/`res`) and graphql-ws (`connectionParams`). */
export function createGraphqlContext(input: ApolloContextInput): GraphqlContext {
  if (input.req) {
    return { req: input.req, res: input.res };
  }

  const authorization = readConnectionAuthorization(input.connectionParams ?? {});
  const req = {
    headers: {
      ...(authorization ? { authorization } : {}),
    },
  } as Request;

  return { req };
}

/** Reads `Authorization` from graphql-ws `connectionParams` (Apollo Client auth link). */
export function readConnectionAuthorization(params: Record<string, unknown>): string | undefined {
  const raw = params.authorization ?? params.Authorization;
  if (typeof raw !== 'string' || raw.length === 0) {
    return undefined;
  }
  return raw;
}

export function isBearerAuthorizationHeader(value: string | undefined): value is string {
  return typeof value === 'string' && value.startsWith('Bearer ');
}