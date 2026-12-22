import { MonitoredService } from './service.entity.js';
export declare class MonitoringResult {
    id: string;
    service: MonitoredService;
    checkedAt: Date;
    success: boolean;
    statusCode: number | null;
    responseTimeMs: number;
    errorMessage: string | null;
    createdAt: Date;
}
