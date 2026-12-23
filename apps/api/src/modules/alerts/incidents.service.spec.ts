import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { IncidentStatus } from '../../domain/entities/incident-status.enum.js';
import type { Incident } from '../../domain/entities/incident.entity.js';
import type { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import { IncidentsService } from './incidents.service.js';

const baseInput = {
  serviceId: 'svc-1',
  failuresThreshold: 3,
  successesToResolve: 2,
  failureSample: {
    checkedAt: new Date('2026-01-01T12:02:00.000Z'),
    errorMessage: 'timeout',
  },
  successSample: {
    checkedAt: new Date('2026-01-01T12:05:00.000Z'),
  },
  latestCheckWasFailure: true,
  latestErrorMessage: 'timeout',
};

describe('IncidentsService', () => {
  it('opens an incident when failures meet the threshold and none is open', async () => {
    const opened: Incident = {
      id: 'inc-1',
      service: { id: 'svc-1' } as Incident['service'],
      status: IncidentStatus.OPEN,
      startedAt: baseInput.failureSample.checkedAt,
      resolvedAt: null,
      lastNotifiedAt: null,
      lastErrorMessage: 'timeout',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const repo = {
      findOpenByServiceId: vi.fn().mockResolvedValue(null),
      openIncident: vi.fn().mockResolvedValue(opened),
      resolveIncident: vi.fn(),
      updateOpenIncidentError: vi.fn(),
      findById: vi.fn(),
    };

    const service = new IncidentsService(repo as unknown as IncidentsRepository);

    await expect(
      service.applyEvaluation({
        ...baseInput,
        consecutiveFailures: 3,
        consecutiveSuccesses: 0,
      }),
    ).resolves.toEqual({ kind: 'opened', incident: opened });

    expect(repo.openIncident).toHaveBeenCalledWith(
      'svc-1',
      baseInput.failureSample.checkedAt,
      'timeout',
    );
  });

  it('does not open when failures are below the threshold', async () => {
    const repo = {
      findOpenByServiceId: vi.fn().mockResolvedValue(null),
      openIncident: vi.fn(),
      resolveIncident: vi.fn(),
      updateOpenIncidentError: vi.fn(),
      findById: vi.fn(),
    };

    const service = new IncidentsService(repo as unknown as IncidentsRepository);

    await expect(
      service.applyEvaluation({
        ...baseInput,
        consecutiveFailures: 2,
        consecutiveSuccesses: 0,
      }),
    ).resolves.toEqual({ kind: 'none' });
    expect(repo.openIncident).not.toHaveBeenCalled();
  });

  it('resolves an open incident after enough consecutive successes', async () => {
    const openIncident: Incident = {
      id: 'inc-1',
      service: { id: 'svc-1' } as Incident['service'],
      status: IncidentStatus.OPEN,
      startedAt: new Date('2026-01-01T12:00:00.000Z'),
      resolvedAt: null,
      lastNotifiedAt: null,
      lastErrorMessage: 'down',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const resolved: Incident = {
      ...openIncident,
      status: IncidentStatus.RESOLVED,
      resolvedAt: baseInput.successSample.checkedAt,
    };
    const repo = {
      findOpenByServiceId: vi.fn().mockResolvedValue(openIncident),
      openIncident: vi.fn(),
      resolveIncident: vi.fn().mockResolvedValue(resolved),
      updateOpenIncidentError: vi.fn(),
      findById: vi.fn(),
    };

    const service = new IncidentsService(repo as unknown as IncidentsRepository);

    await expect(
      service.applyEvaluation({
        ...baseInput,
        consecutiveFailures: 0,
        consecutiveSuccesses: 2,
        latestCheckWasFailure: false,
      }),
    ).resolves.toEqual({ kind: 'resolved', incident: resolved });

    expect(repo.resolveIncident).toHaveBeenCalledWith(
      'inc-1',
      baseInput.successSample.checkedAt,
    );
  });

  it('updates last error on an open incident when checks still fail', async () => {
    const openIncident: Incident = {
      id: 'inc-1',
      service: { id: 'svc-1' } as Incident['service'],
      status: IncidentStatus.OPEN,
      startedAt: new Date(),
      resolvedAt: null,
      lastNotifiedAt: null,
      lastErrorMessage: 'old',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const updated = { ...openIncident, lastErrorMessage: 'new error' };
    const repo = {
      findOpenByServiceId: vi.fn().mockResolvedValue(openIncident),
      openIncident: vi.fn(),
      resolveIncident: vi.fn(),
      updateOpenIncidentError: vi.fn().mockResolvedValue(undefined),
      findById: vi.fn().mockResolvedValue(updated),
    };

    const service = new IncidentsService(repo as unknown as IncidentsRepository);

    await expect(
      service.applyEvaluation({
        ...baseInput,
        consecutiveFailures: 5,
        consecutiveSuccesses: 0,
        latestErrorMessage: 'new error',
      }),
    ).resolves.toEqual({ kind: 'updated', incident: updated });
  });

  it('lists open incidents for a user via the repository', async () => {
    const rows = [{ id: 'inc-1' }];
    const repo = {
      findOpenByUserId: vi.fn().mockResolvedValue(rows),
    };

    const service = new IncidentsService(repo as unknown as IncidentsRepository);

    await expect(service.listOpenForUser('user-1')).resolves.toEqual(rows);
    expect(repo.findOpenByUserId).toHaveBeenCalledWith('user-1');
  });

  it('getByIdForUser throws when the incident is missing or not owned', async () => {
    const repo = {
      findByIdForUser: vi.fn().mockResolvedValue(null),
    };

    const service = new IncidentsService(repo as unknown as IncidentsRepository);

    await expect(service.getByIdForUser('inc-x', 'user-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});