import { NotFoundException } from '@nestjs/common';
import { ServiceType } from '@acme/contracts';
import { describe, expect, it, vi } from 'vitest';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { ServicesService } from '../services/services.service.js';
import { encodeMonitoringResultsCursor } from '../../shared/monitoring-results-cursor.js';
import { AlertsService } from '../alerts/alerts.service.js';
import { MonitoringService } from './monitoring.service.js';
import { ProbeService } from './probe.service.js';
import { StatsPeriod } from './stats-period.enum.js';

const noopAlertsService = {
  evaluateAfterCheck: vi.fn().mockResolvedValue({ evaluated: true }),
};

const noopRealtimePublisher = {
  publishServiceStatusUpdated: vi.fn().mockResolvedValue(undefined),
};

describe('MonitoringService', () => {
  const service: MonitoredService = {
    id: 'svc-1',
    user: { id: 'user-1' } as MonitoredService['user'],
    name: 'API',
    type: ServiceType.REST as MonitoredService['type'],
    url: 'https://1.1.1.1/health',
    method: 'GET',
    headers: null,
    body: null,
    graphqlQuery: null,
    intervalSeconds: 60,
    timeoutMs: 10_000,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('probes the service and persists a monitoring result', async () => {
    const outcome = {
      success: true,
      statusCode: 200,
      responseTimeMs: 42,
      errorMessage: null,
    };
    const saved: MonitoringResult = {
      id: 'result-1',
      service,
      checkedAt: new Date(),
      success: true,
      statusCode: 200,
      responseTimeMs: 42,
      errorMessage: null,
      createdAt: new Date(),
    };

    const servicesService = {
      getByIdForMonitoring: vi.fn().mockResolvedValue(service),
    };
    const probeService = {
      probe: vi.fn().mockResolvedValue(outcome),
    };
    const monitoringResultsRepository = {
      recordCheck: vi.fn().mockResolvedValue(saved),
    };
    const alertsService = {
      evaluateAfterCheck: vi.fn().mockResolvedValue({ evaluated: true }),
    };
    const realtimePublisher = {
      publishServiceStatusUpdated: vi.fn().mockResolvedValue(undefined),
    };

    const monitoring = new MonitoringService(
      servicesService as unknown as ServicesService,
      probeService as unknown as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      alertsService as unknown as AlertsService,
      realtimePublisher as never,
    );

    await expect(monitoring.runCheck('svc-1')).resolves.toEqual(saved);
    expect(servicesService.getByIdForMonitoring).toHaveBeenCalledWith('svc-1');
    expect(probeService.probe).toHaveBeenCalledWith(service);
    expect(monitoringResultsRepository.recordCheck).toHaveBeenCalledWith(service, outcome);
    expect(alertsService.evaluateAfterCheck).toHaveBeenCalledWith('svc-1', saved);
    expect(realtimePublisher.publishServiceStatusUpdated).toHaveBeenCalledWith(
      'user-1',
      'svc-1',
      saved,
    );
  });

  it('propagates when the service does not exist', async () => {
    const servicesService = {
      getByIdForMonitoring: vi.fn().mockRejectedValue(new NotFoundException()),
    };
    const probeService = { probe: vi.fn() };
    const monitoringResultsRepository = { recordCheck: vi.fn() };

    const monitoring = new MonitoringService(
      servicesService as unknown as ServicesService,
      probeService as unknown as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopAlertsService as unknown as AlertsService,
      noopRealtimePublisher as never,
    );

    await expect(monitoring.runCheck('missing')).rejects.toBeInstanceOf(NotFoundException);
    expect(probeService.probe).not.toHaveBeenCalled();
    expect(monitoringResultsRepository.recordCheck).not.toHaveBeenCalled();
  });

  it('runDueChecks runs only services past their interval', async () => {
    const dueService: MonitoredService = { ...service, id: 'due' };
    const freshService: MonitoredService = {
      ...service,
      id: 'fresh',
      intervalSeconds: 300,
    };
    const now = new Date('2026-01-01T12:00:00.000Z');

    const servicesService = {
      listActive: vi.fn().mockResolvedValue([dueService, freshService]),
      getByIdForMonitoring: vi.fn().mockImplementation(async (id: string) => {
        if (id === 'due') return dueService;
        if (id === 'fresh') return freshService;
        throw new NotFoundException();
      }),
    };
    const probeService = { probe: vi.fn().mockResolvedValue({ success: true, statusCode: 200, responseTimeMs: 1, errorMessage: null }) };
    const monitoringResultsRepository = {
      findLatestCheckedAtByServiceIds: vi.fn().mockResolvedValue(
        new Map([
          ['due', new Date('2026-01-01T11:58:00.000Z')],
          ['fresh', new Date('2026-01-01T11:59:50.000Z')],
        ]),
      ),
      recordCheck: vi.fn().mockResolvedValue({ id: 'r1' }),
    };

    const monitoring = new MonitoringService(
      servicesService as unknown as ServicesService,
      probeService as unknown as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopAlertsService as unknown as AlertsService,
      noopRealtimePublisher as never,
    );

    await expect(monitoring.runDueChecks(now)).resolves.toBe(1);
    expect(servicesService.getByIdForMonitoring).toHaveBeenCalledTimes(1);
    expect(servicesService.getByIdForMonitoring).toHaveBeenCalledWith('due');
  });

  it('listResults decodes cursor and returns nextCursor when more rows exist', async () => {
    const checkedAt = new Date('2026-01-01T12:00:00.000Z');
    const row: MonitoringResult = {
      id: 'result-1',
      service,
      checkedAt,
      success: true,
      statusCode: 200,
      responseTimeMs: 10,
      errorMessage: null,
      createdAt: new Date(),
    };
    const monitoringResultsRepository = {
      findHistoryPage: vi.fn().mockResolvedValue({ items: [row], hasNextPage: true }),
    };

    const monitoring = new MonitoringService(
      {} as ServicesService,
      {} as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopAlertsService as unknown as AlertsService,
      noopRealtimePublisher as never,
    );

    const cursor = encodeMonitoringResultsCursor({
      checkedAt: new Date('2026-01-02T00:00:00.000Z'),
      id: 'older',
    });

    await expect(monitoring.listResults('svc-1', 10, cursor)).resolves.toEqual({
      items: [row],
      nextCursor: encodeMonitoringResultsCursor({ checkedAt, id: 'result-1' }),
    });
    expect(monitoringResultsRepository.findHistoryPage).toHaveBeenCalledWith('svc-1', 10, {
      checkedAt: new Date('2026-01-02T00:00:00.000Z'),
      id: 'older',
    });
  });

  it('getUptime24h delegates to repository counts', async () => {
    const now = new Date('2026-06-01T12:00:00.000Z');
    const monitoringResultsRepository = {
      countChecksInWindow: vi.fn().mockResolvedValue({ total: 4, successful: 3 }),
    };

    const monitoring = new MonitoringService(
      {} as ServicesService,
      {} as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopAlertsService as unknown as AlertsService,
      noopRealtimePublisher as never,
    );

    await expect(monitoring.getUptime24h('svc-1', now)).resolves.toBe(75);
    expect(monitoringResultsRepository.countChecksInWindow).toHaveBeenCalledWith(
      'svc-1',
      new Date(now.getTime() - 24 * 60 * 60 * 1000),
    );
  });

  it('getDashboardSummaryForUser counts latest probe outcomes', async () => {
    const servicesService = {
      listForUser: vi.fn().mockResolvedValue([
        { id: 'a' },
        { id: 'b' },
        { id: 'c' },
      ]),
    };
    const monitoringResultsRepository = {
      findLatestByServiceIds: vi.fn().mockResolvedValue(
        new Map([
          ['a', { success: true }],
          ['b', { success: false }],
        ]),
      ),
    };

    const monitoring = new MonitoringService(
      servicesService as unknown as ServicesService,
      {} as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopAlertsService as unknown as AlertsService,
      noopRealtimePublisher as never,
    );

    await expect(monitoring.getDashboardSummaryForUser('user-1')).resolves.toEqual({
      totalServices: 3,
      healthyCount: 1,
      unhealthyCount: 1,
    });
    expect(servicesService.listForUser).toHaveBeenCalledWith('user-1');
  });

  it('getLatencyStats aggregates successful response times', async () => {
    const now = new Date('2026-06-01T12:00:00.000Z');
    const monitoringResultsRepository = {
      findSuccessfulResponseTimesInWindow: vi
        .fn()
        .mockResolvedValue(Array.from({ length: 100 }, (_, index) => index + 1)),
    };

    const monitoring = new MonitoringService(
      {} as ServicesService,
      {} as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopAlertsService as unknown as AlertsService,
      noopRealtimePublisher as never,
    );

    await expect(monitoring.getLatencyStats('svc-1', StatsPeriod.DAYS_7, now)).resolves.toEqual({
      period: StatsPeriod.DAYS_7,
      sampleCount: 100,
      averageMs: 50.5,
      p95Ms: 95,
      p99Ms: 99,
    });
  });
});