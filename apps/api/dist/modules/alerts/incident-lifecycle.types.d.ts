import type { Incident } from '../../domain/entities/incident.entity.js';
export type IncidentLifecycleEvent = {
    kind: 'opened';
    incident: Incident;
} | {
    kind: 'resolved';
    incident: Incident;
} | {
    kind: 'updated';
    incident: Incident;
} | {
    kind: 'none';
};
export type IncidentEvaluationInput = {
    serviceId: string;
    consecutiveFailures: number;
    consecutiveSuccesses: number;
    failuresThreshold: number;
    successesToResolve: number;
    failureSample: {
        checkedAt: Date;
        errorMessage: string | null;
    };
    successSample: {
        checkedAt: Date;
    };
    latestCheckWasFailure: boolean;
    latestErrorMessage: string | null;
};
