import { User } from '../../domain/entities/user.entity.js';
import { ServicesService } from '../services/services.service.js';
import { MonitoringResultObject } from './monitoring.model.js';
import { MonitoringService } from './monitoring.service.js';
export declare class MonitoringResolver {
    private readonly monitoringService;
    private readonly servicesService;
    constructor(monitoringService: MonitoringService, servicesService: ServicesService);
    runCheckNow(user: User, serviceId: string): Promise<MonitoringResultObject>;
}
