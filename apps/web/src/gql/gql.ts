/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "mutation Login($email: String!, $password: String!) {\n  login(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nmutation Register($email: String!, $password: String!) {\n  register(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nquery Me {\n  me {\n    id\n    email\n    role\n  }\n}": typeof types.LoginDocument,
    "query Health {\n  health {\n    status\n    timestamp\n  }\n}": typeof types.HealthDocument,
    "query ServicesList {\n  services {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation CreateService($input: CreateServiceInput!) {\n  createService(input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nquery ServiceDetail($id: ID!) {\n  service(id: $id) {\n    id\n    name\n    type\n    url\n    method\n    headersJson\n    body\n    graphqlQuery\n    intervalSeconds\n    timeoutMs\n    isActive\n  }\n}\n\nmutation UpdateService($id: ID!, $input: UpdateServiceInput!) {\n  updateService(id: $id, input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation DeleteService($id: ID!) {\n  deleteService(id: $id)\n}": typeof types.ServicesListDocument,
};
const documents: Documents = {
    "mutation Login($email: String!, $password: String!) {\n  login(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nmutation Register($email: String!, $password: String!) {\n  register(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nquery Me {\n  me {\n    id\n    email\n    role\n  }\n}": types.LoginDocument,
    "query Health {\n  health {\n    status\n    timestamp\n  }\n}": types.HealthDocument,
    "query ServicesList {\n  services {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation CreateService($input: CreateServiceInput!) {\n  createService(input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nquery ServiceDetail($id: ID!) {\n  service(id: $id) {\n    id\n    name\n    type\n    url\n    method\n    headersJson\n    body\n    graphqlQuery\n    intervalSeconds\n    timeoutMs\n    isActive\n  }\n}\n\nmutation UpdateService($id: ID!, $input: UpdateServiceInput!) {\n  updateService(id: $id, input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation DeleteService($id: ID!) {\n  deleteService(id: $id)\n}": types.ServicesListDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation Login($email: String!, $password: String!) {\n  login(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nmutation Register($email: String!, $password: String!) {\n  register(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nquery Me {\n  me {\n    id\n    email\n    role\n  }\n}"): (typeof documents)["mutation Login($email: String!, $password: String!) {\n  login(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nmutation Register($email: String!, $password: String!) {\n  register(email: $email, password: $password) {\n    accessToken\n    user {\n      id\n      email\n      role\n    }\n  }\n}\n\nquery Me {\n  me {\n    id\n    email\n    role\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Health {\n  health {\n    status\n    timestamp\n  }\n}"): (typeof documents)["query Health {\n  health {\n    status\n    timestamp\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query ServicesList {\n  services {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation CreateService($input: CreateServiceInput!) {\n  createService(input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nquery ServiceDetail($id: ID!) {\n  service(id: $id) {\n    id\n    name\n    type\n    url\n    method\n    headersJson\n    body\n    graphqlQuery\n    intervalSeconds\n    timeoutMs\n    isActive\n  }\n}\n\nmutation UpdateService($id: ID!, $input: UpdateServiceInput!) {\n  updateService(id: $id, input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation DeleteService($id: ID!) {\n  deleteService(id: $id)\n}"): (typeof documents)["query ServicesList {\n  services {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation CreateService($input: CreateServiceInput!) {\n  createService(input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nquery ServiceDetail($id: ID!) {\n  service(id: $id) {\n    id\n    name\n    type\n    url\n    method\n    headersJson\n    body\n    graphqlQuery\n    intervalSeconds\n    timeoutMs\n    isActive\n  }\n}\n\nmutation UpdateService($id: ID!, $input: UpdateServiceInput!) {\n  updateService(id: $id, input: $input) {\n    id\n    name\n    type\n    url\n    isActive\n  }\n}\n\nmutation DeleteService($id: ID!) {\n  deleteService(id: $id)\n}"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;