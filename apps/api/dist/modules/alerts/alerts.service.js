var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { countConsecutiveFromNewest, effectiveAlertRule, historyLimitForRule, isFailureForAlerts, } from './alert-evaluation.util.js';
import { toIncidentObject } from './alerts.model.js';
import { IncidentNotificationService } from './incident-notification.service.js';
import { IncidentsService } from './incidents.service.js';
import { RealtimePublisher } from '../realtime/realtime.publisher.js';
let AlertsService = class AlertsService {
    alertRulesRepository;
    incidentsService;
    monitoringResultsRepository;
    incidentNotificationService;
    realtimePublisher;
    constructor(alertRulesRepository, incidentsService, monitoringResultsRepository, incidentNotificationService, realtimePublisher) {
        this.alertRulesRepository = alertRulesRepository;
        this.incidentsService = incidentsService;
        this.monitoringResultsRepository = monitoringResultsRepository;
        this.incidentNotificationService = incidentNotificationService;
        this.realtimePublisher = realtimePublisher;
    }
    async evaluateAfterCheck(serviceId, latestResult) {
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
        const recent = await this.monitoringResultsRepository.findRecentByServiceId(serviceId, limit);
        const isFailure = (row) => isFailureForAlerts(row, rule);
        const consecutiveFailures = countConsecutiveFromNewest(recent, isFailure);
        const consecutiveSuccesses = countConsecutiveFromNewest(recent, (row) => !isFailure(row));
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
        const incidentId = lifecycle.kind === 'none' ? undefined : lifecycle.incident.id;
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
    async maybeNotifyIncident(serviceId, lifecycle) {
        if (lifecycle.kind !== 'opened' && lifecycle.kind !== 'resolved') {
            return;
        }
        await this.incidentNotificationService.notifyLifecycle(serviceId, lifecycle);
    }
    async maybePublishIncidentRealtime(lifecycle) {
        if (lifecycle.kind !== 'opened' && lifecycle.kind !== 'resolved') {
            return;
        }
        const incident = await this.incidentsService.findByIdWithService(lifecycle.incident.id);
        const ownerUserId = incident?.service?.user?.id;
        if (!incident?.service || !ownerUserId) {
            return;
        }
        await this.realtimePublisher.publishIncidentUpdated(ownerUserId, toIncidentObject(incident));
    }
};
AlertsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [AlertRulesRepository,
        IncidentsService,
        MonitoringResultsRepository,
        IncidentNotificationService,
        RealtimePublisher])
], AlertsService);
export { AlertsService };
//# sourceMappingURL=alerts.service.js.map