import { Repository } from 'typeorm';
import { AlertRule } from '../../../domain/entities/alert-rule.entity.js';
export declare class AlertRulesRepository {
    private readonly repo;
    constructor(repo: Repository<AlertRule>);
    findByServiceId(serviceId: string): Promise<AlertRule | null>;
    upsertForService(serviceId: string, data: {
        consecutiveFailuresThreshold: number;
        consecutiveSuccessesToResolve: number;
        latencyThresholdMs: number | null;
        isEnabled: boolean;
    }): Promise<AlertRule>;
}
