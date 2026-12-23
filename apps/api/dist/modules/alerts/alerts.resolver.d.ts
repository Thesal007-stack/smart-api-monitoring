import { User } from '../../domain/entities/user.entity.js';
import { AlertRuleObject, IncidentObject, UpsertAlertRuleInput } from './alerts.model.js';
import { AlertRulesService } from './alert-rules.service.js';
import { IncidentStatus } from './incident-status.enum.js';
import { IncidentsService } from './incidents.service.js';
export declare class AlertsResolver {
    private readonly incidentsService;
    private readonly alertRulesService;
    constructor(incidentsService: IncidentsService, alertRulesService: AlertRulesService);
    incidents(user: User, status?: IncidentStatus, limit?: number): Promise<IncidentObject[]>;
    incident(user: User, id: string): Promise<IncidentObject>;
    alertRule(user: User, serviceId: string): Promise<AlertRuleObject | null>;
    upsertAlertRule(user: User, serviceId: string, input: UpsertAlertRuleInput): Promise<AlertRuleObject>;
}
