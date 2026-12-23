import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { StatsPeriod } from './stats-period.enum.js';
export declare class MonitoringResultObject {
    id: string;
    checkedAt: string;
    success: boolean;
    statusCode: number | null;
    responseTimeMs: number;
    errorMessage: string | null;
}
export declare class MonitoringResultsPageObject {
    items: MonitoringResultObject[];
    nextCursor: string | null;
}
export declare class DashboardSummaryObject {
    totalServices: number;
    healthyCount: number;
    unhealthyCount: number;
}
export declare class LatencyStatsObject {
    period: StatsPeriod;
    sampleCount: number;
    averageMs: number | null;
    p95Ms: number | null;
    p99Ms: number | null;
}
export declare function toMonitoringResultObject(entity: MonitoringResult): MonitoringResultObject;
