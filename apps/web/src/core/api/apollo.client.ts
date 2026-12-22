import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client";
import { createAuthLink } from "@/core/api/auth-link";
import { createErrorLink } from "@/core/api/error-link";

/** Proxied to the Nest API via `next.config.ts` rewrites (`API_URL`). */
export const graphqlHttpUri = "/api/graphql";

let apolloClient: ApolloClient | undefined;

function createApolloClient(): ApolloClient {
  const httpLink = new HttpLink({ uri: graphqlHttpUri });

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: ApolloLink.from([createErrorLink(), createAuthLink(), httpLink]),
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