import { MonitoredService } from './service.entity.js';
export declare class AlertRule {
    id: string;
    service: MonitoredService;
    consecutiveFailuresThreshold: number;
    consecutiveSuccessesToResolve: number;
    latencyThresholdMs: number | null;
    isEnabled: boolean;
    createdAt: Date;
    updatedAt: Date;
}
