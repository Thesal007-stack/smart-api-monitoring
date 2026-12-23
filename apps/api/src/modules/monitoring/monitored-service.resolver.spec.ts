import { describe, expect, it, vi } from 'vitest';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoredServiceObject } from '../services/services.model.js';
import { MonitoredServiceResolver } from './monitored-service.resolver.js';
import { MonitoringLatestResultLoader } from './monitoring-latest-result.loader.js';
import { MonitoringUptime24hLoader } from './monitoring-uptime24h.loader.js';
import { MonitoringUptime7dLoader } from './monitoring-uptime7d.loader.js';
import { toMonitoringResultObject } from './monitoring.model.js';

function createResolver(loaders: {
  latestResultLoader: { load: ReturnType<typeof vi.fn> };
  uptime24hLoader?: { load: ReturnType<typeof vi.fn> };
  uptime7dLoader?: { load: ReturnType<typeof vi.fn> };
}) {
  return new MonitoredServiceResolver(
    loaders.latestResultLoader as unknown as MonitoringLatestResultLoader,
    (loaders.uptime24hLoader ?? { load: vi.fn() }) as unknown as MonitoringUptime24hLoader,
    (loaders.uptime7dLoader ?? { load: vi.fn() }) as unknown as MonitoringUptime7dLoader,
  );
}

describe('MonitoredServiceResolver', () => {
  const service: MonitoredServiceObject = {
    id: 'svc-1',
    name: 'API',
    type: ServiceType.REST,
    url: 'https://example.com/health',
    method: 'GET',
    headersJson: null,
    body: null,
    graphqlQuery: null,
    intervalSeconds: 60,
    timeoutMs: 10_000,
    isActive: true,
  };

  const monitoringResult: MonitoringResult = {
    id: 'check-1',
    service: { id: 'svc-1' } as MonitoringResult['service'],
    checkedAt: new Date('2026-01-01T12:00:00.000Z'),
    success: true,
    statusCode: 200,
    responseTimeMs: 42,
    errorMessage: null,
    createdAt: new Date(),
  };

  it('latestResult maps the newest check for the service', async () => {
    const latestResultLoader = {
      load: vi.fn().mockResolvedValue(monitoringResult),
    };
    const resolver = createResolver({ latestResultLoader });

    const result = await resolver.latestResult(service);

    expect(latestResultLoader.load).toHaveBeenCalledWith('svc-1');
    expect(result).toEqual(toMonitoringResultObject(monitoringResult));
  });

  it('latestResult returns null when the service has no checks', async () => {
    const latestResultLoader = {
      load: vi.fn().mockResolvedValue(null),
    };
    const resolver = createResolver({ latestResultLoader });

    await expect(resolver.latestResult(service)).resolves.toBeNull();
  });

  it('uptime24h loads rolling 24h availability', async () => {
    const uptime24hLoader = {
      load: vi.fn().mockResolvedValue(99.5),
    };
    const resolver = createResolver({
      latestResultLoader: { load: vi.fn() },
      uptime24hLoader,
    });

    await expect(resolver.uptime24h(service)).resolves.toBe(99.5);
    expect(uptime24hLoader.load).toHaveBeenCalledWith('svc-1');
  });

  it('uptime7d loads rolling 7d availability', async () => {
    const uptime7dLoader = {
      load: vi.fn().mockResolvedValue(98.25),
    };
    const resolver = createResolver({
      latestResultLoader: { load: vi.fn() },
      uptime7dLoader,
    });

    await expect(resolver.uptime7d(service)).resolves.toBe(98.25);
    expect(uptime7dLoader.load).toHaveBeenCalledWith('svc-1');
  });
});