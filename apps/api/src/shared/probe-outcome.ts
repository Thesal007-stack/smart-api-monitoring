/** Result of a single HTTP/GraphQL probe (before persistence). */
export type ProbeOutcome = {
  success: boolean;
  statusCode: number | null;
  responseTimeMs: number;
  errorMessage: string | null;
};