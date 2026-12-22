import { Repository } from 'typeorm';
import { MonitoringResult } from '../../../domain/entities/monitoring-result.entity.js';
import type { MonitoredService } from '../../../domain/entities/service.entity.js';
import type { ProbeOutcome } from '../../../shared/probe-outcome.js';
export declare class MonitoringResultsRepository {
    private readonly repo;
    constructor(repo: Repository<MonitoringResult>);
    get repository(): Repository<MonitoringResult>;
    recordCheck(service: MonitoredService, outcome: ProbeOutcome, checkedAt?: Date): Promise<MonitoringResult>;
    findLatestCheckedAtByServiceIds(serviceIds: string[]): Promise<Map<string, Date>>;
}
