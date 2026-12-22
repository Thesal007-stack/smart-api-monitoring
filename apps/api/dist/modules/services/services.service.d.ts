import type { CreateServiceInput, UpdateServiceInput } from '@acme/contracts';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { BaseService } from '../../shared/base.service.js';
export declare class ServicesService extends BaseService<MonitoredService> {
    private readonly servicesRepository;
    constructor(servicesRepository: ServicesRepository);
    listForUser(userId: string): Promise<MonitoredService[]>;
    listActive(): Promise<MonitoredService[]>;
    getByIdForMonitoring(serviceId: string): Promise<MonitoredService>;
    getForUser(serviceId: string, userId: string): Promise<MonitoredService>;
    createForUser(userId: string, input: CreateServiceInput): Promise<MonitoredService>;
    updateForUser(serviceId: string, userId: string, input: UpdateServiceInput): Promise<MonitoredService>;
    deleteForUser(serviceId: string, userId: string): Promise<void>;
    private findOwnedOrFail;
}
