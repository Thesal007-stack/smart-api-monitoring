import { AlertRule } from '../../domain/entities/alert-rule.entity.js';
import { Incident } from '../../domain/entities/incident.entity.js';
import { IncidentStatus } from './incident-status.enum.js';
export declare class AlertRuleObject {
    id: string;
    serviceId: string;
    consecutiveFailuresThreshold: number;
    consecutiveSuccessesToResolve: number;
    latencyThresholdMs: number | null;
    isEnabled: boolean;
}
export declare class UpsertAlertRuleInput {
    consecutiveFailuresThreshold: number;
    consecutiveSuccessesToResolve: number;
    latencyThresholdMs?: number | null;
    isEnabled: boolean;
}
export declare class IncidentObject {
    id: string;
    serviceId: string;
    serviceName: string;
    status: IncidentStatus;
    startedAt: string;
    resolvedAt: string | null;
    lastErrorMessage: string | null;
}
export declare function toAlertRuleObject(entity: AlertRule, serviceId: string): AlertRuleObject;
export declare function toIncidentObject(entity: Incident): IncidentObject;
