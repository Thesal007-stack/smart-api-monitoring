import { IncidentStatus } from './incident-status.enum.js';
import { MonitoredService } from './service.entity.js';
export declare class Incident {
    id: string;
    service: MonitoredService;
    status: IncidentStatus;
    startedAt: Date;
    resolvedAt: Date | null;
    lastNotifiedAt: Date | null;
    lastErrorMessage: string | null;
    createdAt: Date;
    updatedAt: Date;
}
