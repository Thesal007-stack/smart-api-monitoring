import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { MonitoringResultObject } from '../monitoring/monitoring.model.js';
export declare class MonitoredServiceObject {
    id: string;
    name: string;
    type: ServiceType;
    url: string;
    method: string;
    headersJson: string | null;
    body: string | null;
    graphqlQuery: string | null;
    intervalSeconds: number;
    timeoutMs: number;
    isActive: boolean;
    latestResult?: MonitoringResultObject | null;
    uptime24h?: number | null;
    uptime7d?: number | null;
}
export declare class CreateServiceInput {
    name: string;
    type: ServiceType;
    url: string;
    method?: string;
    headersJson?: string | null;
    body?: string | null;
    graphqlQuery?: string | null;
    intervalSeconds?: number;
    timeoutMs?: number;
    isActive?: boolean;
}
export declare class UpdateServiceInput {
    name?: string;
    type?: ServiceType;
    url?: string;
    method?: string;
    headersJson?: string | null;
    body?: string | null;
    graphqlQuery?: string | null;
    intervalSeconds?: number;
    timeoutMs?: number;
    isActive?: boolean;
}
export declare function toMonitoredServiceObject(entity: MonitoredService): MonitoredServiceObject;
export declare function graphQlInputToContractShape(input: CreateServiceInput | UpdateServiceInput): Record<string, unknown>;
