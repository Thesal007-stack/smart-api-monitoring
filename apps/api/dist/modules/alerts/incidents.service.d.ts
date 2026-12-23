import { IncidentStatus } from '../../domain/entities/incident-status.enum.js';
import type { Incident } from '../../domain/entities/incident.entity.js';
import { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import type { IncidentEvaluationInput, IncidentLifecycleEvent } from './incident-lifecycle.types.js';
export declare class IncidentsService {
    private readonly incidentsRepository;
    constructor(incidentsRepository: IncidentsRepository);
    findOpenForService(serviceId: string): Promise<Incident | null>;
    listOpenForUser(userId: string): Promise<Incident[]>;
    listForUser(userId: string, options?: {
        status?: IncidentStatus;
        limit?: number;
    }): Promise<Incident[]>;
    findByIdWithService(incidentId: string): Promise<Incident | null>;
    getByIdForUser(incidentId: string, userId: string): Promise<Incident>;
    applyEvaluation(input: IncidentEvaluationInput): Promise<IncidentLifecycleEvent>;
}
