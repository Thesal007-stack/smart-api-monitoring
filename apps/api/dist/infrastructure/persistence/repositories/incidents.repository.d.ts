import { Repository } from 'typeorm';
import { IncidentStatus } from '../../../domain/entities/incident-status.enum.js';
import { Incident } from '../../../domain/entities/incident.entity.js';
export declare class IncidentsRepository {
    private readonly repo;
    constructor(repo: Repository<Incident>);
    findById(incidentId: string): Promise<Incident | null>;
    findByIdWithService(incidentId: string): Promise<Incident | null>;
    findByIdForUser(incidentId: string, userId: string): Promise<Incident | null>;
    findOpenByServiceId(serviceId: string): Promise<Incident | null>;
    findOpenByUserId(userId: string, limit?: number): Promise<Incident[]>;
    findForUser(userId: string, options: {
        status?: IncidentStatus;
        limit: number;
    }): Promise<Incident[]>;
    openIncident(serviceId: string, startedAt: Date, lastErrorMessage: string | null): Promise<Incident>;
    resolveIncident(incidentId: string, resolvedAt: Date): Promise<Incident>;
    updateOpenIncidentError(incidentId: string, lastErrorMessage: string | null): Promise<void>;
    markLastNotified(incidentId: string, notifiedAt: Date): Promise<void>;
}
