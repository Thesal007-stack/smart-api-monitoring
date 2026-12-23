import { Injectable, NotFoundException } from '@nestjs/common';
import { IncidentStatus } from '../../domain/entities/incident-status.enum.js';
import type { Incident } from '../../domain/entities/incident.entity.js';
import { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import type {
  IncidentEvaluationInput,
  IncidentLifecycleEvent,
} from './incident-lifecycle.types.js';

/** Opens, resolves, and lists incidents (P6-T03 / ALERT-3). */
@Injectable()
export class IncidentsService {
  constructor(private readonly incidentsRepository: IncidentsRepository) {}

  findOpenForService(serviceId: string): Promise<Incident | null> {
    return this.incidentsRepository.findOpenByServiceId(serviceId);
  }

  /** Active outages for services owned by the user. */
  listOpenForUser(userId: string): Promise<Incident[]> {
    return this.incidentsRepository.findOpenByUserId(userId);
  }

  listForUser(
    userId: string,
    options: { status?: IncidentStatus; limit?: number } = {},
  ): Promise<Incident[]> {
    const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
    return this.incidentsRepository.findForUser(userId, {
      status: options.status,
      limit,
    });
  }

  /** Loads service + owner for realtime subscription payloads (P7-T04). */
  findByIdWithService(incidentId: string): Promise<Incident | null> {
    return this.incidentsRepository.findByIdWithService(incidentId);
  }

  async getByIdForUser(incidentId: string, userId: string): Promise<Incident> {
    const incident = await this.incidentsRepository.findByIdForUser(incidentId, userId);
    if (!incident?.service) {
      throw new NotFoundException(`Incident ${incidentId} not found`);
    }
    return incident;
  }

  /**
   * Apply streak counts from alert evaluation: open, resolve, or refresh an open incident.
   */
  async applyEvaluation(input: IncidentEvaluationInput): Promise<IncidentLifecycleEvent> {
    const openIncident = await this.incidentsRepository.findOpenByServiceId(input.serviceId);

    if (
      !openIncident &&
      input.consecutiveFailures >= input.failuresThreshold
    ) {
      const incident = await this.incidentsRepository.openIncident(
        input.serviceId,
        input.failureSample.checkedAt,
        input.failureSample.errorMessage,
      );
      return { kind: 'opened', incident };
    }

    if (
      openIncident &&
      input.consecutiveSuccesses >= input.successesToResolve
    ) {
      const incident = await this.incidentsRepository.resolveIncident(
        openIncident.id,
        input.successSample.checkedAt,
      );
      return { kind: 'resolved', incident };
    }

    if (openIncident && input.latestCheckWasFailure) {
      await this.incidentsRepository.updateOpenIncidentError(
        openIncident.id,
        input.latestErrorMessage,
      );
      const incident = await this.incidentsRepository.findById(openIncident.id);
      if (!incident || incident.status !== IncidentStatus.OPEN) {
        return { kind: 'none' };
      }
      return { kind: 'updated', incident };
    }

    return { kind: 'none' };
  }
}