import { describe, expect, it, vi } from 'vitest';
import type { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import type { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import type { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { AlertsService } from './alerts.service.js';
import type { IncidentNotificationService } from './incident-notification.service.js';
import type { IncidentsService } from './incidents.service.js';

const noopNotificationService = {
  notifyLifecycle: vi.fn().mockResolvedValue(undefined),
};

const noopRealtimePublisher = {
  publishIncidentUpdated: vi.fn().mockResolvedValue(undefined),
};

function result(success: boolean, checkedAt: Date): MonitoringResult {
  return {
    id: `r-${checkedAt.getTime()}`,
    service: { id: 'svc-1' } as MonitoringResult['service'],
    checkedAt,
    success,
    statusCode: success ? 200 : 503,
    responseTimeMs: 50,
    errorMessage: success ? null : 'down',
    createdAt: checkedAt,
  };
}

describe('AlertsService', () => {
  const t0 = new Date('2026-01-01T12:00:00.000Z');
  const t1 = new Date('2026-01-01T12:01:00.000Z');
  const t2 = new Date('2026-01-01T12:02:00.000Z');

  it('delegates lifecycle changes to IncidentsService after counting streaks', async () => {
    const latest = result(false, t2);
    const alertRulesRepository = {
      findByServiceId: vi.fn().mockResolvedValue(null),
    };
    const incidentsService = {
      applyEvaluation: vi.fn().mockResolvedValue({
        kind: 'opened',
        incident: { id: 'inc-1' },
      }),
      findByIdWithService: vi.fn().mockResolvedValue({
        id: 'inc-1',
        status: 'OPEN',
        startedAt: t2,
        resolvedAt: null,
        lastErrorMessage: 'down',
        service: { id: 'svc-1', name: 'API', user: { id: 'user-1' } },
      }),
    };
    const realtimePublisher = {
      publishIncidentUpdated: vi.fn().mockResolvedValue(undefined),
    };
    const monitoringResultsRepository = {
      findRecentByServiceId: vi
        .fn()
        .mockResolvedValue([result(false, t2), result(false, t1), result(false, t0)]),
    };

    const service = new AlertsService(
      alertRulesRepository as unknown as AlertRulesRepository,
      incidentsService as unknown as IncidentsService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopNotificationService as unknown as IncidentNotificationService,
      realtimePublisher as never,
    );

    const outcome = await service.evaluateAfterCheck('svc-1', latest);

    expect(outcome.incidentOpened).toBe(true);
    expect(noopNotificationService.notifyLifecycle).toHaveBeenCalledWith('svc-1', {
      kind: 'opened',
      incident: { id: 'inc-1' },
    });
    expect(realtimePublisher.publishIncidentUpdated).toHaveBeenCalled();
    expect(outcome.consecutiveFailures).toBe(3);
    expect(incidentsService.applyEvaluation).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceId: 'svc-1',
        consecutiveFailures: 3,
        failuresThreshold: 3,
        successesToResolve: 2,
      }),
    );
  });

  it('skips evaluation when the alert rule is disabled', async () => {
    const latest = result(false, t2);
    const alertRulesRepository = {
      findByServiceId: vi.fn().mockResolvedValue({
        isEnabled: false,
        consecutiveFailuresThreshold: 1,
        consecutiveSuccessesToResolve: 1,
        latencyThresholdMs: null,
      }),
    };
    const incidentsService = {
      applyEvaluation: vi.fn(),
    };
    const monitoringResultsRepository = {
      findRecentByServiceId: vi.fn(),
    };

    const service = new AlertsService(
      alertRulesRepository as unknown as AlertRulesRepository,
      incidentsService as unknown as IncidentsService,
      monitoringResultsRepository as unknown as MonitoringResultsRepository,
      noopNotificationService as unknown as IncidentNotificationService,
      noopRealtimePublisher as never,
    );

    const outcome = await service.evaluateAfterCheck('svc-1', latest);

    expect(outcome.evaluated).toBe(false);
    expect(monitoringResultsRepository.findRecentByServiceId).not.toHaveBeenCalled();
    expect(incidentsService.applyEvaluation).not.toHaveBeenCalled();
  });
});