import type { UpsertAlertRuleInput } from '@acme/contracts';
import { AlertRule } from '../../domain/entities/alert-rule.entity.js';
import { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import { ServicesService } from '../services/services.service.js';
export declare class AlertRulesService {
    private readonly alertRulesRepository;
    private readonly servicesService;
    constructor(alertRulesRepository: AlertRulesRepository, servicesService: ServicesService);
    getForService(serviceId: string, userId: string): Promise<AlertRule | null>;
    upsertForService(serviceId: string, userId: string, input: UpsertAlertRuleInput): Promise<AlertRule>;
}
