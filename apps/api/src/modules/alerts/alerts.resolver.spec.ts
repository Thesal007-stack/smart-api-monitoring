import { describe, expect, it, vi } from 'vitest';
import { IncidentStatus } from '../../domain/entities/incident-status.enum.js';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { AlertsResolver } from './alerts.resolver.js';
import type { AlertRulesService } from './alert-rules.service.js';
import type { IncidentsService } from './incidents.service.js';

describe('AlertsResolver', () => {
  const user = {
    id: 'user-1',
    email: 'u@example.com',
    passwordHash: 'hash',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const incidentEntity = {
    id: 'inc-1',
    service: { id: 'svc-1', name: 'API' },
    status: IncidentStatus.OPEN,
    startedAt: new Date('2026-01-01T12:00:00.000Z'),
    resolvedAt: null,
    lastErrorMessage: 'down',
    lastNotifiedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('incidents maps entities for the current user', async () => {
    const incidentsService = {
      listForUser: vi.fn().mockResolvedValue([incidentEntity]),
      getByIdForUser: vi.fn(),
    };
    const resolver = new AlertsResolver(
      incidentsService as unknown as IncidentsService,
      {} as AlertRulesService,
    );

    const result = await resolver.incidents(user, IncidentStatus.OPEN, 10);

    expect(result).toHaveLength(1);
    expect(result[0]?.serviceName).toBe('API');
    expect(incidentsService.listForUser).toHaveBeenCalledWith('user-1', {
      status: IncidentStatus.OPEN,
      limit: 10,
    });
  });

  it('upsertAlertRule validates input and returns GraphQL shape', async () => {
    const alertRulesService = {
      getForService: vi.fn(),
      upsertForService: vi.fn().mockResolvedValue({
        id: 'rule-1',
        consecutiveFailuresThreshold: 4,
        consecutiveSuccessesToResolve: 2,
        latencyThresholdMs: 500,
        isEnabled: true,
      }),
    };
    const resolver = new AlertsResolver(
      {} as IncidentsService,
      alertRulesService as unknown as AlertRulesService,
    );

    const result = await resolver.upsertAlertRule(user, 'svc-1', {
      consecutiveFailuresThreshold: 4,
      consecutiveSuccessesToResolve: 2,
      latencyThresholdMs: 500,
      isEnabled: true,
    });

    expect(result.serviceId).toBe('svc-1');
    expect(result.consecutiveFailuresThreshold).toBe(4);
    expect(alertRulesService.upsertForService).toHaveBeenCalledWith(
      'svc-1',
      'user-1',
      expect.objectContaining({ consecutiveFailuresThreshold: 4 }),
    );
  });
});