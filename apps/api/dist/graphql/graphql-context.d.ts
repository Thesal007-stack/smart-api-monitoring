import type { Request, Response } from 'express';
export type GraphqlContext = {
    req: Request & {
        user?: unknown;
    };
    res?: Response;
};
type ApolloContextInput = {
    req?: Request;
    res?: Response;
    connectionParams?: Record<string, unknown>;
};
export declare function createGraphqlContext(input: ApolloContextInput): GraphqlContext;
export declare function readConnectionAuthorization(params: Record<string, unknown>): string | undefined;
export declare function isBearerAuthorizationHeader(value: string | undefined): value is string;
export {};
