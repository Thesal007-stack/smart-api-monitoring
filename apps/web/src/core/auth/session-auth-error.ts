/** GraphQL errors that mean the stored JWT is missing or no longer valid. */
export function isSessionAuthGraphqlMessage(message: string): boolean {
  const normalized = message.trim().toLowerCase();
  return normalized === "unauthorized" || normalized.includes("unauthenticated");
}