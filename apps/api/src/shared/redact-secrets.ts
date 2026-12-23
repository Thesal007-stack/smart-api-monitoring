import { isAxiosError } from 'axios';
import { isSensitiveHeaderName } from './sensitive-headers.js';

const SAFE_PROBE_ERROR =
  /^(Not a (REST|GraphQL) service|missing_graphql_query|invalid_graphql_response|graphql_errors|ssrf_blocked|timeout|request_failed|network_error|dns_error|connection_refused|connection_reset|HTTP \d{3})$/;

/** Remove credential-like substrings from free-form text (logs, stacks). */
export function redactSecretsInText(text: string): string {
  return text
    .replace(/Bearer\s+[^\s'"]+/gi, 'Bearer [REDACTED]')
    .replace(/Basic\s+[^\s'"]+/gi, 'Basic [REDACTED]')
    .replace(/enc:v1:[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/(api[_-]?key|token|password|secret)=([^&\s'"]+)/gi, '$1=[REDACTED]')
    .replace(/:\/\/[^@\s/]+@/g, '://[REDACTED]@');
}

/** Map probe failures to short codes safe to persist in `monitoring_results.error_message`. */
export function sanitizeProbeErrorMessage(message: string | null): string | null {
  if (message === null) {
    return null;
  }

  const redacted = redactSecretsInText(message).trim();
  if (SAFE_PROBE_ERROR.test(redacted)) {
    return redacted;
  }
  if (/^[a-z][a-z0-9_]{0,63}$/.test(redacted)) {
    return redacted;
  }
  return 'request_failed';
}

export function redactHeadersForLog(
  headers: Record<string, string> | null | undefined,
): Record<string, string> | null {
  if (headers == null) {
    return null;
  }

  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(headers)) {
    out[name] = isSensitiveHeaderName(name) ? '[REDACTED]' : value;
  }
  return out;
}

/** Classify axios transport errors without surfacing raw `error.message` (may include URLs or secrets). */
export function axiosNetworkErrorCode(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'request_failed';
  }

  const code = error.code;
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return 'dns_error';
  }
  if (code === 'ECONNREFUSED') {
    return 'connection_refused';
  }
  if (code === 'ECONNRESET') {
    return 'connection_reset';
  }
  return 'network_error';
}