import type { ApolloClient, OperationVariables } from "@apollo/client";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import { getApolloClient } from "@/core/api/apollo.client";

/**
 * Thin repository-style wrapper: delegates execution + caching to Apollo.
 * Subclasses group feature operations; avoid putting business logic here.
 */
export abstract class BaseApi {
  constructor(protected readonly client: ApolloClient = getApolloClient()) {}

  protected query<TResult, TVariables extends OperationVariables>(
    document: TypedDocumentNode<TResult, TVariables>,
    variables?: TVariables,
  ) {
    if (variables === undefined) {
      // Apollo 4 requires VariablesOption even for empty variable maps.
      return this.client.query({ query: document } as never);
    }
    return this.client.query<TResult, TVariables>({ query: document, variables });
  }

  protected mutate<TResult, TVariables extends OperationVariables>(
    document: TypedDocumentNode<TResult, TVariables>,
    variables: TVariables,
  ) {
    return this.client.mutate<TResult, TVariables>({ mutation: document, variables });
  }
}