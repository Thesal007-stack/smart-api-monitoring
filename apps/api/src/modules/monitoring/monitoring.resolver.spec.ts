import { describe, expect, it, vi } from 'vitest';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { ServicesService } from '../services/services.service.js';
import { MonitoringResolver } from './monitoring.resolver.js';
import { MonitoringService } from './monitoring.service.js';
import { toMonitoringResultObject } from './monitoring.model.js';

describe('MonitoringResolver', () => {
  const user = {
    id: 'user-1',
    email: 'u@example.com',
    passwordHash: 'hash',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const service = {
    id: 'svc-1',
    user,
    name: 'API',
    type: ServiceType.REST,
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

  const monitoringResult: MonitoringResult = {
    id: 'check-1',
    service,
    checkedAt: new Date('2026-01-01T12:00:00.000Z'),
    success: true,
    statusCode: 200,
    responseTimeMs: 33,
    errorMessage: null,
    createdAt: new Date(),
  };

  it('runCheckNow verifies ownership then runs a probe', async () => {
    const servicesService = {
      getForUser: vi.fn().mockResolvedValue(service),
    };
    const monitoringService = {
      runCheck: vi.fn().mockResolvedValue(monitoringResult),
    };

    const resolver = new MonitoringResolver(
      monitoringService as unknown as MonitoringService,
      servicesService as unknown as ServicesService,
    );

    const result = await resolver.runCheckNow(user, 'svc-1');

    expect(servicesService.getForUser).toHaveBeenCalledWith('svc-1', 'user-1');
    expect(monitoringService.runCheck).toHaveBeenCalledWith('svc-1');
    expect(result).toEqual(toMonitoringResultObject(monitoringResult));
  });
});