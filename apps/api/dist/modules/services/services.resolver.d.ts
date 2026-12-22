import { User } from '../../domain/entities/user.entity.js';
import { CreateServiceInput, MonitoredServiceObject, UpdateServiceInput } from './services.model.js';
import { ServicesService } from './services.service.js';
export declare class ServicesResolver {
    private readonly servicesService;
    constructor(servicesService: ServicesService);
    services(user: User): Promise<MonitoredServiceObject[]>;
    service(user: User, id: string): Promise<MonitoredServiceObject>;
    createService(user: User, input: CreateServiceInput): Promise<MonitoredServiceObject>;
    updateService(user: User, id: string, input: UpdateServiceInput): Promise<MonitoredServiceObject>;
    deleteService(user: User, id: string): Promise<boolean>;
}
