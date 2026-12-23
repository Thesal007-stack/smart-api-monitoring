import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
export declare class MonitoringUptime7dLoader {
    private readonly resultsRepository;
    private readonly windowStart;
    private readonly loader;
    constructor(resultsRepository: MonitoringResultsRepository);
    load(serviceId: string): Promise<number | null>;
}
