import { ServiceType } from './service-type.enum.js';
import { User } from './user.entity.js';
export declare class MonitoredService {
    id: string;
    user: User;
    name: string;
    type: ServiceType;
    url: string;
    method: string;
    headers: Record<string, string> | null;
    body: string | null;
    graphqlQuery: string | null;
    intervalSeconds: number;
    timeoutMs: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
