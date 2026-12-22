import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { getAccessToken } from "@/lib/auth-token";

/** Proxied to the Nest API via `next.config.ts` rewrites (`API_URL`). */
export const graphqlHttpUri = "/api/graphql";

const httpLink = new HttpLink({
  uri: graphqlHttpUri,
});

const authLink = new SetContextLink((prevContext) => {
  const token = getAccessToken();
  const headers = { ...prevContext.headers };

  if (token) {
    headers.authorization = `Bearer ${token}`;
  } else {
    delete headers.authorization;
  }

  return { headers };
});

export function makeApolloClient() {
  return new ApolloClient({
    cache: new InMemoryCache(),
    link: ApolloLink.from([authLink, httpLink]),
  });
}