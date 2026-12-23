import { User } from '../../domain/entities/user.entity.js';
import { ServicesService } from '../services/services.service.js';
import { DashboardSummaryObject, LatencyStatsObject, MonitoringResultObject, MonitoringResultsPageObject } from './monitoring.model.js';
import { MonitoringService } from './monitoring.service.js';
import { StatsPeriod } from './stats-period.enum.js';
export declare class MonitoringResolver {
    private readonly monitoringService;
    private readonly servicesService;
    constructor(monitoringService: MonitoringService, servicesService: ServicesService);
    dashboardSummary(user: User): Promise<DashboardSummaryObject>;
    monitoringResults(user: User, serviceId: string, limit: number, cursor?: string | null): Promise<MonitoringResultsPageObject>;
    latencyStats(user: User, serviceId: string, period: StatsPeriod): Promise<LatencyStatsObject>;
    runCheckNow(user: User, serviceId: string): Promise<MonitoringResultObject>;
}
