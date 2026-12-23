import { describe, expect, it } from 'vitest';
import { AxiosError } from 'axios';
import {
  axiosNetworkErrorCode,
  redactHeadersForLog,
  redactSecretsInText,
  sanitizeProbeErrorMessage,
} from './redact-secrets.js';

describe('redactSecretsInText', () => {
  it('redacts bearer tokens and URL credentials', () => {
    const text = 'GET failed Authorization: Bearer super-secret-token https://user:pass@example.com/path';
    expect(redactSecretsInText(text)).not.toContain('super-secret-token');
    expect(redactSecretsInText(text)).not.toContain('user:pass');
    expect(redactSecretsInText(text)).toContain('Bearer [REDACTED]');
  });
});

describe('sanitizeProbeErrorMessage', () => {
  it('keeps known probe error codes', () => {
    expect(sanitizeProbeErrorMessage('timeout')).toBe('timeout');
    expect(sanitizeProbeErrorMessage('HTTP 503')).toBe('HTTP 503');
  });

  it('rejects messages that may contain secrets', () => {
    expect(sanitizeProbeErrorMessage('connect failed Bearer abc123')).toBe('request_failed');
  });
});

describe('redactHeadersForLog', () => {
  it('masks sensitive header values', () => {
    expect(
      redactHeadersForLog({
        Authorization: 'Bearer x',
        'X-Trace': '1',
      }),
    ).toEqual({
      Authorization: '[REDACTED]',
      'X-Trace': '1',
    });
  });
});

describe('axiosNetworkErrorCode', () => {
  it('maps axios codes to stable labels', () => {
    const err = new AxiosError('secret url with token=abc', 'ENOTFOUND');
    expect(axiosNetworkErrorCode(err)).toBe('dns_error');
  });
});