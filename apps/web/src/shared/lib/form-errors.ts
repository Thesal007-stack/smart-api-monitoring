import { CombinedGraphQLErrors } from "@apollo/client/errors";
import type { ZodError } from "zod";

export function formatZodError(error: ZodError): string {
  return error.issues.map((issue) => issue.message).join(" ");
}

export function apolloErrorMessage(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const message = error.errors[0]?.message;
    if (message) return message;
  }
  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }
  return "Something went wrong. Please try again.";
}