export function headersToGqlJson(
  headers: Record<string, string> | null | undefined,
): string | undefined {
  if (!headers || Object.keys(headers).length === 0) {
    return undefined;
  }
  return JSON.stringify(headers);
}