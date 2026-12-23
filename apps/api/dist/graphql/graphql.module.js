var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { join } from 'node:path';
import { createGraphqlContext, isBearerAuthorizationHeader, readConnectionAuthorization, } from './graphql-context.js';
const isProduction = process.env.NODE_ENV === 'production';
const apiPackageRoot = join(import.meta.dirname, '../..');
let GraphqlModule = class GraphqlModule {
};
GraphqlModule = __decorate([
    Module({
        imports: [
            GraphQLModule.forRoot({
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
                        onConnect: (context) => {
                            const authorization = readConnectionAuthorization(context.connectionParams ?? {});
                            if (!isBearerAuthorizationHeader(authorization)) {
                                const socket = context.extra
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
], GraphqlModule);
export { GraphqlModule };
//# sourceMappingURL=graphql.module.js.map