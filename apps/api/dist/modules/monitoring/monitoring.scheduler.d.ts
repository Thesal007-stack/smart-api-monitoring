import { MonitoringService } from './monitoring.service.js';
export declare function resolveMonitoringTickMs(): number;
export declare class MonitoringScheduler {
    private readonly monitoringService;
    private readonly logger;
    private tickInFlight;
    constructor(monitoringService: MonitoringService);
    handleTick(): Promise<void>;
}
