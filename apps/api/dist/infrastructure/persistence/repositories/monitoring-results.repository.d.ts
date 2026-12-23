import { Repository } from 'typeorm';
import { MonitoringResult } from '../../../domain/entities/monitoring-result.entity.js';
import type { MonitoredService } from '../../../domain/entities/service.entity.js';
import type { ProbeOutcome } from '../../../shared/probe-outcome.js';
import type { MonitoringResultsCursor } from '../../../shared/monitoring-results-cursor.js';
export declare class MonitoringResultsRepository {
    private readonly repo;
    constructor(repo: Repository<MonitoringResult>);
    get repository(): Repository<MonitoringResult>;
    recordCheck(service: MonitoredService, outcome: ProbeOutcome, checkedAt?: Date): Promise<MonitoringResult>;
    findLatestByServiceId(serviceId: string): Promise<MonitoringResult | null>;
    findRecentByServiceId(serviceId: string, limit: number): Promise<MonitoringResult[]>;
    findLatestByServiceIds(serviceIds: string[]): Promise<Map<string, MonitoringResult>>;
    countChecksInWindow(serviceId: string, since: Date): Promise<{
        total: number;
        successful: number;
    }>;
    countChecksInWindowByServiceIds(serviceIds: string[], since: Date): Promise<Map<string, {
        total: number;
        successful: number;
    }>>;
    findSuccessfulResponseTimesInWindow(serviceId: string, since: Date): Promise<number[]>;
    findHistoryPage(serviceId: string, limit: number, after: MonitoringResultsCursor | null): Promise<{
        items: MonitoringResult[];
        hasNextPage: boolean;
    }>;
    findLatestCheckedAtByServiceIds(serviceIds: string[]): Promise<Map<string, Date>>;
}
