import { describe, expect, it } from 'vitest';
import { SsrfBlockedError, SsrfGuard } from './ssrf-guard.js';

describe('SsrfGuard.assertAllowedProbeUrl', () => {
  it('allows public HTTPS URLs with literal IPs', () => {
    const url = SsrfGuard.assertAllowedProbeUrl('https://1.1.1.1/health');
    expect(url.hostname).toBe('1.1.1.1');
  });

  it('blocks loopback IPv4', () => {
    expect(() => SsrfGuard.assertAllowedProbeUrl('http://127.0.0.1/')).toThrow(SsrfBlockedError);
  });

  it('blocks RFC1918 ranges', () => {
    expect(() => SsrfGuard.assertAllowedProbeUrl('https://10.0.0.5/api')).toThrow(SsrfBlockedError);
    expect(() => SsrfGuard.assertAllowedProbeUrl('https://192.168.0.1/')).toThrow(SsrfBlockedError);
    expect(() => SsrfGuard.assertAllowedProbeUrl('https://172.16.0.1/')).toThrow(SsrfBlockedError);
  });

  it('blocks link-local and metadata-style IPv4', () => {
    expect(() => SsrfGuard.assertAllowedProbeUrl('http://169.254.169.254/')).toThrow(
      SsrfBlockedError,
    );
  });

  it('blocks IPv6 loopback', () => {
    expect(() => SsrfGuard.assertAllowedProbeUrl('http://[::1]/')).toThrow(SsrfBlockedError);
  });

  it('blocks localhost hostnames', () => {
    expect(() => SsrfGuard.assertAllowedProbeUrl('http://localhost:3000/')).toThrow(
      SsrfBlockedError,
    );
    expect(() => SsrfGuard.assertAllowedProbeUrl('https://app.localhost/')).toThrow(SsrfBlockedError);
  });

  it('blocks non-http(s) schemes', () => {
    expect(() => SsrfGuard.assertAllowedProbeUrl('ftp://example.com/')).toThrow(SsrfBlockedError);
    expect(() => SsrfGuard.assertAllowedProbeUrl('file:///etc/passwd')).toThrow(SsrfBlockedError);
  });

  it('blocks URLs with embedded credentials', () => {
    expect(() => SsrfGuard.assertAllowedProbeUrl('https://user:pass@1.1.1.1/')).toThrow(
      SsrfBlockedError,
    );
  });
});

describe('SsrfGuard.assertAllowedProbeUrlResolved', () => {
  it('rejects localhost after DNS resolution', async () => {
    await expect(SsrfGuard.assertAllowedProbeUrlResolved('http://localhost/')).rejects.toThrow(
      SsrfBlockedError,
    );
  });

  it('allows literal public IP without extra lookup', async () => {
    const url = await SsrfGuard.assertAllowedProbeUrlResolved('https://8.8.8.8/dns-query');
    expect(url.hostname).toBe('8.8.8.8');
  });
});