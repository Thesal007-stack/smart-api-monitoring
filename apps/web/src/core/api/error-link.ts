import { ErrorLink } from "@apollo/client/link/error";
import { CombinedGraphQLErrors, ServerError } from "@apollo/client/errors";
import { clearAccessToken, getAccessToken } from "@/core/auth/auth-token";
import { isSessionAuthGraphqlMessage } from "@/core/auth/session-auth-error";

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
        const message = gqlError.message;
        const extensions = gqlError.extensions as Record<string, unknown> | undefined;

        if (isSessionAuthGraphqlMessage(message)) {
          if (getAccessToken()) {
            clearAccessToken();
          }
          continue;
        }

        const notify = onGraphqlError ?? defaultNotify;
        notify(message, extensions);
      }
      return;
    }

    const notify = onGraphqlError ?? defaultNotify;
    notify(describeNetworkError(error));
  });
}

function describeNetworkError(error: unknown): string {
  if (ServerError.is(error)) {
    if (error.statusCode >= 500 && process.env.NODE_ENV !== "production") {
      return (
        `API unavailable (HTTP ${error.statusCode}). ` +
        "If you just saved API code, wait for Nest to finish restarting, then refresh."
      );
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

function defaultNotify(message: string): void {
  if (process.env.NODE_ENV !== "production") {
    console.error("[GraphQL]", message);
  }
}