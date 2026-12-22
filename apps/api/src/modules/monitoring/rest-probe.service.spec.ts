import { describe, expect, it, vi } from 'vitest';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import type { MonitoredService } from '../../domain/entities/service.entity.js';
import { SsrfGuard } from '../../shared/ssrf-guard.js';
import { RestProbeService } from './rest-probe.service.js';

function restService(overrides: Partial<MonitoredService> = {}): MonitoredService {
  return {
    id: 'svc-1',
    name: 'API',
    type: ServiceType.REST,
    url: 'https://1.1.1.1/health',
    method: 'GET',
    headers: { 'X-Test': '1' },
    body: null,
    graphqlQuery: null,
    intervalSeconds: 60,
    timeoutMs: 5000,
    isActive: true,
    user: { id: 'user-1' } as MonitoredService['user'],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('RestProbeService', () => {
  it('returns success for HTTP 2xx with timing and status', async () => {
    const requestFn = vi.fn().mockResolvedValue({ status: 200, data: { ok: true } });
    const resolvedSpy = vi
      .spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved')
      .mockResolvedValue(new URL('https://1.1.1.1/health'));

    const probe = new RestProbeService(requestFn);
    const outcome = await probe.probe(restService());

    expect(outcome.success).toBe(true);
    expect(outcome.statusCode).toBe(200);
    expect(outcome.errorMessage).toBeNull();
    expect(outcome.responseTimeMs).toBeGreaterThanOrEqual(0);
    expect(requestFn).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://1.1.1.1/health',
        method: 'GET',
        headers: { 'X-Test': '1' },
        timeout: 5000,
        data: undefined,
      }),
    );

    resolvedSpy.mockRestore();
  });

  it('marks non-2xx responses as failed but keeps status code', async () => {
    const requestFn = vi.fn().mockResolvedValue({ status: 503, data: '' });
    vi.spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved').mockResolvedValue(
      new URL('https://1.1.1.1/health'),
    );

    const probe = new RestProbeService(requestFn);
    const outcome = await probe.probe(restService());

    expect(outcome.success).toBe(false);
    expect(outcome.statusCode).toBe(503);
    expect(outcome.errorMessage).toBe('HTTP 503');
  });

  it('sends body for POST and respects timeout', async () => {
    const requestFn = vi.fn().mockResolvedValue({ status: 201, data: '' });
    vi.spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved').mockResolvedValue(
      new URL('https://1.1.1.1/items'),
    );

    const probe = new RestProbeService(requestFn);
    await probe.probe(
      restService({
        method: 'POST',
        body: '{"id":1}',
        timeoutMs: 12_000,
        url: 'https://1.1.1.1/items',
      }),
    );

    expect(requestFn).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        data: '{"id":1}',
        timeout: 12_000,
      }),
    );
  });

  it('maps axios timeouts to error_message timeout', async () => {
    const requestFn = vi.fn().mockRejectedValue({ isAxiosError: true, code: 'ECONNABORTED' });
    vi.spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved').mockResolvedValue(
      new URL('https://1.1.1.1/health'),
    );

    const probe = new RestProbeService(requestFn);
    const outcome = await probe.probe(restService());

    expect(outcome.success).toBe(false);
    expect(outcome.statusCode).toBeNull();
    expect(outcome.errorMessage).toBe('timeout');
  });

  it('blocks targets that fail SSRF resolution', async () => {
    const requestFn = vi.fn();
    vi.spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved').mockRejectedValue(
      new Error('blocked'),
    );

    const probe = new RestProbeService(requestFn);
    const outcome = await probe.probe(restService({ url: 'http://127.0.0.1/' }));

    expect(outcome.success).toBe(false);
    expect(outcome.errorMessage).toBe('ssrf_blocked');
    expect(requestFn).not.toHaveBeenCalled();
  });
});