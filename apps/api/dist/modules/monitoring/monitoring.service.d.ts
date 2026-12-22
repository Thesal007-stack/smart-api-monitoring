import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { ServicesService } from '../services/services.service.js';
import { ProbeService } from './probe.service.js';
export declare class MonitoringService {
    private readonly servicesService;
    private readonly probeService;
    private readonly monitoringResultsRepository;
    constructor(servicesService: ServicesService, probeService: ProbeService, monitoringResultsRepository: MonitoringResultsRepository);
    runCheck(serviceId: string): Promise<MonitoringResult>;
    runDueChecks(now?: Date): Promise<number>;
}
