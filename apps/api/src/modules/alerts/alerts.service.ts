import { Injectable } from '@nestjs/common';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import {
  countConsecutiveFromNewest,
  effectiveAlertRule,
  historyLimitForRule,
  isFailureForAlerts,
} from './alert-evaluation.util.js';
import { toIncidentObject } from './alerts.model.js';
import { IncidentNotificationService } from './incident-notification.service.js';
import { IncidentsService } from './incidents.service.js';
import type { IncidentLifecycleEvent } from './incident-lifecycle.types.js';
import { RealtimePublisher } from '../realtime/realtime.publisher.js';

export type AlertEvaluationResult = {
  evaluated: boolean;
  consecutiveFailures: number;
  consecutiveSuccesses: number;
  incidentOpened: boolean;
  incidentResolved: boolean;
  incidentId?: string;
};

/** Evaluates alert rules after each monitoring check (P6-T02). */
@Injectable()
export class AlertsService {
  constructor(
    private readonly alertRulesRepository: AlertRulesRepository,
    private readonly incidentsService: IncidentsService,
    private readonly monitoringResultsRepository: MonitoringResultsRepository,
    private readonly incidentNotificationService: IncidentNotificationService,
    private readonly realtimePublisher: RealtimePublisher,
  ) {}

  /**
   * Load recent probe history, count consecutive failures/successes, open or resolve incidents.
   */
  async evaluateAfterCheck(
    serviceId: string,
    latestResult: MonitoringResult,
  ): Promise<AlertEvaluationResult> {
    const storedRule = await this.alertRulesRepository.findByServiceId(serviceId);
    const rule = effectiveAlertRule(storedRule);

    if (!rule.isEnabled) {
      return {
        evaluated: false,
        consecutiveFailures: 0,
        consecutiveSuccesses: 0,
        incidentOpened: false,
        incidentResolved: false,
      };
    }

    const limit = historyLimitForRule(rule);
    const recent = await this.monitoringResultsRepository.findRecentByServiceId(
      serviceId,
      limit,
    );
    const isFailure = (row: MonitoringResult) => isFailureForAlerts(row, rule);
    const consecutiveFailures = countConsecutiveFromNewest(recent, isFailure);
    const consecutiveSuccesses = countConsecutiveFromNewest(
      recent,
      (row) => !isFailure(row),
    );

    const newestFailure = recent.find(isFailure);
    const newestSuccess = recent.find((row) => !isFailure(row));

    const lifecycle = await this.incidentsService.applyEvaluation({
      serviceId,
      consecutiveFailures,
      consecutiveSuccesses,
      failuresThreshold: rule.consecutiveFailuresThreshold,
      successesToResolve: rule.consecutiveSuccessesToResolve,
      failureSample: {
        checkedAt: newestFailure?.checkedAt ?? latestResult.checkedAt,
        errorMessage: newestFailure?.errorMessage ?? latestResult.errorMessage,
      },
      successSample: {
        checkedAt: newestSuccess?.checkedAt ?? latestResult.checkedAt,
      },
      latestCheckWasFailure: isFailureForAlerts(latestResult, rule),
      latestErrorMessage: latestResult.errorMessage,
    });

    const incidentId =
      lifecycle.kind === 'none' ? undefined : lifecycle.incident.id;

    await this.maybeNotifyIncident(serviceId, lifecycle);
    await this.maybePublishIncidentRealtime(lifecycle);

    return {
      evaluated: true,
      consecutiveFailures,
      consecutiveSuccesses,
      incidentOpened: lifecycle.kind === 'opened',
      incidentResolved: lifecycle.kind === 'resolved',
      incidentId,
    };
  }

  private async maybeNotifyIncident(
    serviceId: string,
    lifecycle: IncidentLifecycleEvent,
  ): Promise<void> {
    if (lifecycle.kind !== 'opened' && lifecycle.kind !== 'resolved') {
      return;
    }
    await this.incidentNotificationService.notifyLifecycle(serviceId, lifecycle);
  }

  private async maybePublishIncidentRealtime(lifecycle: IncidentLifecycleEvent): Promise<void> {
    if (lifecycle.kind !== 'opened' && lifecycle.kind !== 'resolved') {
      return;
    }
    const incident = await this.incidentsService.findByIdWithService(lifecycle.incident.id);
    const ownerUserId = incident?.service?.user?.id;
    if (!incident?.service || !ownerUserId) {
      return;
    }
    await this.realtimePublisher.publishIncidentUpdated(
      ownerUserId,
      toIncidentObject(incident),
    );
  }
}