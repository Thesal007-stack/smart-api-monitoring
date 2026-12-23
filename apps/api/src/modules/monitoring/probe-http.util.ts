import { type AxiosRequestConfig, isAxiosError } from 'axios';
import {
  axiosNetworkErrorCode,
  sanitizeProbeErrorMessage,
} from '../../shared/redact-secrets.js';
import { SsrfBlockedError } from '../../shared/ssrf-guard.js';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';

export const HTTP_SUCCESS_MIN = 200;
export const HTTP_SUCCESS_MAX = 299;

export type AxiosRequestFn = <T = unknown>(
  config: AxiosRequestConfig,
) => Promise<{ status: number; data: T }>;

export function redirectTargetUrl(options: Record<string, unknown>): string {
  if (typeof options.href === 'string') {
    return options.href;
  }
  const protocol = typeof options.protocol === 'string' ? options.protocol : 'http:';
  const host =
    typeof options.host === 'string'
      ? options.host
      : typeof options.hostname === 'string'
        ? options.hostname
        : '';
  const path = typeof options.path === 'string' ? options.path : '/';
  return `${protocol}//${host}${path}`;
}

export function elapsedMs(started: number): number {
  return Math.max(0, Math.round(performance.now() - started));
}

export function probeFailure(
  started: number,
  opts: { statusCode: number | null; errorMessage: string },
): ProbeOutcome {
  return {
    success: false,
    statusCode: opts.statusCode,
    responseTimeMs: elapsedMs(started),
    errorMessage: sanitizeProbeErrorMessage(opts.errorMessage),
  };
}

export function ssrfProbeFailure(started: number): ProbeOutcome {
  return probeFailure(started, { statusCode: null, errorMessage: 'ssrf_blocked' });
}

export function axiosProbeFailure(started: number, error: unknown): ProbeOutcome {
  if (error instanceof SsrfBlockedError) {
    return ssrfProbeFailure(started);
  }

  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return probeFailure(started, { statusCode: null, errorMessage: 'timeout' });
    }
    if (error.response) {
      const statusCode = error.response.status;
      const success = statusCode >= HTTP_SUCCESS_MIN && statusCode <= HTTP_SUCCESS_MAX;
      return {
        success,
        statusCode,
        responseTimeMs: elapsedMs(started),
        errorMessage: success ? null : `HTTP ${statusCode}`,
      };
    }
    return probeFailure(started, {
      statusCode: null,
      errorMessage: axiosNetworkErrorCode(error),
    });
  }

  return probeFailure(started, { statusCode: null, errorMessage: 'request_failed' });
}

export function httpSuccess(statusCode: number): boolean {
  return statusCode >= HTTP_SUCCESS_MIN && statusCode <= HTTP_SUCCESS_MAX;
}