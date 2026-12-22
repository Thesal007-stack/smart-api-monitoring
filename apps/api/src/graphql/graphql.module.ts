import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'node:path';

const isProduction = process.env.NODE_ENV === 'production';

/** Compiled module lives in `dist/graphql`; two levels up is the `apps/api` package root. */
const apiPackageRoot = join(import.meta.dirname, '../..');

/**
 * Code-first GraphQL (decorators → generated `src/schema.gql`).
 * GraphiQL at `/api/graphql` when not in production (`main.ts` global prefix `api`).
 */
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(apiPackageRoot, 'src/schema.gql'),
      sortSchema: true,
      path: 'graphql',
      useGlobalPrefix: true,
      context: ({ req, res }: { req: unknown; res: unknown }) => ({ req, res }),
      graphiql: !isProduction,
      introspection: !isProduction,
    }),
  ],
})
export class GraphqlModule {}