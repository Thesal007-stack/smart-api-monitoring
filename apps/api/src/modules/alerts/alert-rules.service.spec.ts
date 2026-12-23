import { describe, expect, it, vi } from 'vitest';
import type { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import type { ServicesService } from '../services/services.service.js';
import { AlertRulesService } from './alert-rules.service.js';

describe('AlertRulesService', () => {
  it('upsert verifies service ownership then saves', async () => {
    const rule = {
      id: 'rule-1',
      consecutiveFailuresThreshold: 3,
      consecutiveSuccessesToResolve: 2,
      latencyThresholdMs: null,
      isEnabled: true,
    };
    const servicesService = {
      getForUser: vi.fn().mockResolvedValue({ id: 'svc-1' }),
    };
    const alertRulesRepository = {
      findByServiceId: vi.fn(),
      upsertForService: vi.fn().mockResolvedValue(rule),
    };

    const service = new AlertRulesService(
      alertRulesRepository as unknown as AlertRulesRepository,
      servicesService as unknown as ServicesService,
    );

    await expect(
      service.upsertForService('svc-1', 'user-1', {
        consecutiveFailuresThreshold: 3,
        consecutiveSuccessesToResolve: 2,
        latencyThresholdMs: null,
        isEnabled: true,
      }),
    ).resolves.toEqual(rule);

    expect(servicesService.getForUser).toHaveBeenCalledWith('svc-1', 'user-1');
    expect(alertRulesRepository.upsertForService).toHaveBeenCalled();
  });
});