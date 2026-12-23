import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { createClient } from "graphql-ws";
import { getAccessToken } from "@/core/auth/auth-token";
import { resolveGraphqlWsUri } from "@/core/api/graphql-ws-uri";

export function createGraphqlWsLink(): GraphQLWsLink {
  return new GraphQLWsLink(
    createClient({
      url: resolveGraphqlWsUri(),
      connectionParams: () => {
        const token = getAccessToken();
        return token ? { authorization: `Bearer ${token}` } : {};
      },
      retryAttempts: 5,
    }),
  );
}