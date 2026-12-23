import type { PubSub } from 'graphql-subscriptions';
import type { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import type { IncidentObject } from '../alerts/alerts.model.js';
export declare class RealtimePublisher {
    private readonly pubSub;
    constructor(pubSub: PubSub);
    publishServiceStatusUpdated(ownerUserId: string, serviceId: string, result: MonitoringResult): Promise<void>;
    publishIncidentUpdated(ownerUserId: string, incident: IncidentObject): Promise<void>;
}
