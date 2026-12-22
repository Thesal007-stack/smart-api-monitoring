import { MonitoredServiceObject } from '../services/services.model.js';
import { MonitoringLatestResultLoader } from './monitoring-latest-result.loader.js';
import { MonitoringUptime24hLoader } from './monitoring-uptime24h.loader.js';
import { MonitoringResultObject } from './monitoring.model.js';
export declare class MonitoredServiceResolver {
    private readonly latestResultLoader;
    private readonly uptime24hLoader;
    constructor(latestResultLoader: MonitoringLatestResultLoader, uptime24hLoader: MonitoringUptime24hLoader);
    latestResult(service: MonitoredServiceObject): Promise<MonitoringResultObject | null>;
    uptime24h(service: MonitoredServiceObject): Promise<number | null>;
}
