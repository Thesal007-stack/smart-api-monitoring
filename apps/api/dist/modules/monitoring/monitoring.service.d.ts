import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { ServicesService } from '../services/services.service.js';
import { AlertsService } from '../alerts/alerts.service.js';
import { RealtimePublisher } from '../realtime/realtime.publisher.js';
import { ProbeService } from './probe.service.js';
import { StatsPeriod } from './stats-period.enum.js';
export declare class MonitoringService {
    private readonly servicesService;
    private readonly probeService;
    private readonly monitoringResultsRepository;
    private readonly alertsService;
    private readonly realtimePublisher;
    constructor(servicesService: ServicesService, probeService: ProbeService, monitoringResultsRepository: MonitoringResultsRepository, alertsService: AlertsService, realtimePublisher: RealtimePublisher);
    runCheck(serviceId: string): Promise<MonitoringResult>;
    runDueChecks(now?: Date): Promise<number>;
    listResults(serviceId: string, limit?: number, cursor?: string | null): Promise<{
        items: MonitoringResult[];
        nextCursor: string | null;
    }>;
    getUptime24h(serviceId: string, now?: Date): Promise<number | null>;
    getDashboardSummaryForUser(userId: string): Promise<{
        totalServices: number;
        healthyCount: number;
        unhealthyCount: number;
    }>;
    getLatencyStats(serviceId: string, period: StatsPeriod, now?: Date): Promise<{
        sampleCount: number;
        averageMs: number | null;
        p95Ms: number | null;
        p99Ms: number | null;
        period: StatsPeriod;
    }>;
}
