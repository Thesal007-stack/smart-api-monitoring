import { NotFoundException } from '@nestjs/common';
import { ServiceType } from '@acme/contracts';
import { describe, expect, it, vi } from 'vitest';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { ServicesService } from '../services/services.service.js';
import { MonitoringService } from './monitoring.service.js';
import { ProbeService } from './probe.service.js';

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

    const monitoring = new MonitoringService(
      servicesService as unknown as ServicesService,
      probeService as unknown as ProbeService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
    );

    await expect(monitoring.runCheck('svc-1')).resolves.toEqual(saved);
    expect(servicesService.getByIdForMonitoring).toHaveBeenCalledWith('svc-1');
    expect(probeService.probe).toHaveBeenCalledWith(service);
    expect(monitoringResultsRepository.recordCheck).toHaveBeenCalledWith(service, outcome);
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
    );

    await expect(monitoring.runDueChecks(now)).resolves.toBe(1);
    expect(servicesService.getByIdForMonitoring).toHaveBeenCalledTimes(1);
    expect(servicesService.getByIdForMonitoring).toHaveBeenCalledWith('due');
  });
});