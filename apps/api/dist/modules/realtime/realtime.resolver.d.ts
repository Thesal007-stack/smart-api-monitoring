import type { PubSub } from 'graphql-subscriptions';
import { IncidentObject } from '../alerts/alerts.model.js';
import { ServiceStatusUpdateObject } from './realtime.model.js';
type ServiceStatusUpdatedPayload = {
    serviceStatusUpdated: ServiceStatusUpdateObject;
    ownerUserId: string;
};
type IncidentUpdatedPayload = {
    incidentUpdated: IncidentObject;
    ownerUserId: string;
};
export declare class RealtimeResolver {
    private readonly pubSub;
    constructor(pubSub: PubSub);
    serviceStatusUpdated(_serviceId?: string | null): import("graphql-subscriptions/dist/pubsub-async-iterable-iterator.js").PubSubAsyncIterableIterator<ServiceStatusUpdatedPayload>;
    incidentUpdated(): import("graphql-subscriptions/dist/pubsub-async-iterable-iterator.js").PubSubAsyncIterableIterator<IncidentUpdatedPayload>;
}
export {};
