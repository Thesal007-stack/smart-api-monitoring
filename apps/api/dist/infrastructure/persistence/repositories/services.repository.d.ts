import { Repository } from 'typeorm';
import { MonitoredService } from '../../../domain/entities/service.entity.js';
export declare class ServicesRepository {
    private readonly repo;
    constructor(repo: Repository<MonitoredService>);
    get repository(): Repository<MonitoredService>;
    findAllByUserId(userId: string): Promise<MonitoredService[]>;
    findByIdAndUserId(id: string, userId: string): Promise<MonitoredService | null>;
    findByIdWithOwner(id: string): Promise<MonitoredService | null>;
    findAllActive(): Promise<MonitoredService[]>;
}
