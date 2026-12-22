import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
export declare class MonitoringLatestResultLoader {
    private readonly resultsRepository;
    private readonly loader;
    constructor(resultsRepository: MonitoringResultsRepository);
    load(serviceId: string): Promise<MonitoringResult | null>;
}
