import { RetryLink } from "@apollo/client/link/retry";
import { ServerError } from "@apollo/client/errors";

const MAX_ATTEMPTS = 4;

/** Retries when the Next rewrite proxy cannot reach a restarting Nest API (dev hot reload). */
export function createRetryLink(): RetryLink {
  return new RetryLink({
    delay: { initial: 400, max: 2_000, jitter: true },
    attempts: (count, _operation, error) => {
      if (count > MAX_ATTEMPTS) {
        return false;
      }
      if (ServerError.is(error) && error.statusCode >= 500) {
        return true;
      }
      return false;
    },
  });
}