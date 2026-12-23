import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client";
import { getMainDefinition } from "@apollo/client/utilities";
import { createAuthLink } from "@/core/api/auth-link";
import { createErrorLink } from "@/core/api/error-link";
import { createRetryLink } from "@/core/api/retry-link";
import { createGraphqlWsLink } from "@/core/api/ws-link";

/** Proxied to the Nest API via `next.config.ts` rewrites (`API_URL`). */
export const graphqlHttpUri = "/api/graphql";

let apolloClient: ApolloClient | undefined;

function createApolloClient(): ApolloClient {
  const httpLink = new HttpLink({ uri: graphqlHttpUri });
  const wsLink = createGraphqlWsLink();
  const httpChain = ApolloLink.from([
    createErrorLink(),
    createAuthLink(),
    createRetryLink(),
    httpLink,
  ]);
  const link = ApolloLink.split(
    ({ query }) => {
      const definition = getMainDefinition(query);
      return definition.kind === "OperationDefinition" && definition.operation === "subscription";
    },
    wsLink,
    httpChain,
  );

  return new ApolloClient({
    cache: new InMemoryCache(),
    link,
  });
}

/** Singleton Apollo Client for the browser session. */
export function getApolloClient(): ApolloClient {
  if (!apolloClient) {
    apolloClient = createApolloClient();
  }
  return apolloClient;
}

/** Clear cache and drop singleton (e.g. logout). */
export async function resetApolloClient(): Promise<void> {
  if (apolloClient) {
    await apolloClient.clearStore();
    apolloClient = undefined;
  }
}