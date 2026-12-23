import { describe, expect, it, vi } from 'vitest';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { RealtimePublisher } from './realtime.publisher.js';
import { INCIDENT_UPDATED_TRIGGER, SERVICE_STATUS_UPDATED_TRIGGER } from './realtime.constants.js';
import { IncidentStatus } from '../alerts/incident-status.enum.js';

describe('RealtimePublisher', () => {
  it('publishServiceStatusUpdated maps result and owner for PubSub', async () => {
    const publish = vi.fn().mockResolvedValue(undefined);
    const publisher = new RealtimePublisher({ publish } as never);
    const checkedAt = new Date('2026-01-01T00:00:00.000Z');
    const result: MonitoringResult = {
      id: 'result-1',
      service: { id: 'svc-1' } as MonitoringResult['service'],
      checkedAt,
      success: true,
      statusCode: 200,
      responseTimeMs: 12,
      errorMessage: null,
      createdAt: new Date(),
    };

    await publisher.publishServiceStatusUpdated('user-1', 'svc-1', result);

    expect(publish).toHaveBeenCalledWith(SERVICE_STATUS_UPDATED_TRIGGER, {
      serviceStatusUpdated: {
        serviceId: 'svc-1',
        result: {
          id: 'result-1',
          checkedAt: checkedAt.toISOString(),
          success: true,
          statusCode: 200,
          responseTimeMs: 12,
          errorMessage: null,
        },
      },
      ownerUserId: 'user-1',
    });
  });

  it('publishIncidentUpdated sends incident payload for subscription filter', async () => {
    const publish = vi.fn().mockResolvedValue(undefined);
    const publisher = new RealtimePublisher({ publish } as never);
    const incident = {
      id: 'inc-1',
      serviceId: 'svc-1',
      serviceName: 'API',
      status: IncidentStatus.OPEN,
      startedAt: '2026-01-01T00:00:00.000Z',
      resolvedAt: null,
      lastErrorMessage: 'timeout',
    };

    await publisher.publishIncidentUpdated('user-1', incident);

    expect(publish).toHaveBeenCalledWith(INCIDENT_UPDATED_TRIGGER, {
      incidentUpdated: incident,
      ownerUserId: 'user-1',
    });
  });
});