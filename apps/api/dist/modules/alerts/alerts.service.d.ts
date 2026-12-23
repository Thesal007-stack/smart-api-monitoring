import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { IncidentNotificationService } from './incident-notification.service.js';
import { IncidentsService } from './incidents.service.js';
export type AlertEvaluationResult = {
    evaluated: boolean;
    consecutiveFailures: number;
    consecutiveSuccesses: number;
    incidentOpened: boolean;
    incidentResolved: boolean;
    incidentId?: string;
};
export declare class AlertsService {
    private readonly alertRulesRepository;
    private readonly incidentsService;
    private readonly monitoringResultsRepository;
    private readonly incidentNotificationService;
    constructor(alertRulesRepository: AlertRulesRepository, incidentsService: IncidentsService, monitoringResultsRepository: MonitoringResultsRepository, incidentNotificationService: IncidentNotificationService);
    evaluateAfterCheck(serviceId: string, latestResult: MonitoringResult): Promise<AlertEvaluationResult>;
    private maybeNotifyIncident;
}
