import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import type { Context } from 'graphql-ws';
import { join } from 'node:path';
import {
  createGraphqlContext,
  isBearerAuthorizationHeader,
  readConnectionAuthorization,
} from './graphql-context.js';

const isProduction = process.env.NODE_ENV === 'production';

/** Compiled module lives in `dist/graphql`; two levels up is the `apps/api` package root. */
const apiPackageRoot = join(import.meta.dirname, '../..');

/**
 * Code-first GraphQL (decorators → generated `src/schema.gql`).
 * GraphiQL at `/api/graphql` when not in production (`main.ts` global prefix `api`).
 * Subscriptions: graphql-ws on the same path (`/api/graphql`).
 */
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(apiPackageRoot, 'src/schema.gql'),
      sortSchema: true,
      path: 'graphql',
      useGlobalPrefix: true,
      context: createGraphqlContext,
      graphiql: !isProduction,
      introspection: !isProduction,
      subscriptions: {
        'graphql-ws': {
          onConnect: (context: Context<Record<string, unknown> | undefined>) => {
            const authorization = readConnectionAuthorization(context.connectionParams ?? {});
            if (!isBearerAuthorizationHeader(authorization)) {
              const socket = (context.extra as { socket?: { close: (code: number, reason: string) => void } })
                .socket;
              socket?.close(4401, 'Unauthorized');
              return false;
            }
            return true;
          },
        },
      },
    }),
  ],
})
export class GraphqlModule {}