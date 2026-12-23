import { describe, expect, it } from 'vitest';
import { isSensitiveHeaderName } from './sensitive-headers.js';

describe('isSensitiveHeaderName', () => {
  it('matches common auth headers case-insensitively', () => {
    expect(isSensitiveHeaderName('Authorization')).toBe(true);
    expect(isSensitiveHeaderName('x-api-key')).toBe(true);
    expect(isSensitiveHeaderName('X-Custom-Token')).toBe(true);
  });

  it('does not mark generic headers as sensitive', () => {
    expect(isSensitiveHeaderName('Content-Type')).toBe(false);
    expect(isSensitiveHeaderName('X-Request-Id')).toBe(false);
  });
});