/** Nest DI token for the in-process PubSub engine (replace with Redis in production). */
export const PUB_SUB = Symbol('PUB_SUB');

/** PubSub trigger names — payload keys must match GraphQL subscription field names. */
export const SERVICE_STATUS_UPDATED_TRIGGER = 'serviceStatusUpdated';
export const INCIDENT_UPDATED_TRIGGER = 'incidentUpdated';