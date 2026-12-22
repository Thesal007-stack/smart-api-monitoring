import { ErrorLink } from "@apollo/client/link/error";
import { CombinedGraphQLErrors } from "@apollo/client/errors";

export type GraphqlErrorHandler = (message: string, extensions?: Record<string, unknown>) => void;

let onGraphqlError: GraphqlErrorHandler | undefined;

/** Optional hook for UI toasts/logging; default is `console.error` in development. */
export function setGraphqlErrorHandler(handler: GraphqlErrorHandler | undefined): void {
  onGraphqlError = handler;
}

/**
 * Central place for GraphQL/network errors. Does not replace Apollo cache behavior.
 * Auth redirects stay in route guards / feature hooks.
 */
export function createErrorLink(): ErrorLink {
  return new ErrorLink(({ error }) => {
    if (CombinedGraphQLErrors.is(error)) {
      for (const gqlError of error.errors) {
        const notify = onGraphqlError ?? defaultNotify;
        notify(gqlError.message, gqlError.extensions as Record<string, unknown> | undefined);
      }
      return;
    }

    const notify = onGraphqlError ?? defaultNotify;
    notify(error.message);
  });
}

function defaultNotify(message: string): void {
  if (process.env.NODE_ENV !== "production") {
    console.error("[GraphQL]", message);
  }
}