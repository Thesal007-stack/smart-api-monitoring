import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
export declare class MonitoringResultObject {
    id: string;
    checkedAt: string;
    success: boolean;
    statusCode: number | null;
    responseTimeMs: number;
    errorMessage: string | null;
}
export declare function toMonitoringResultObject(entity: MonitoringResult): MonitoringResultObject;
