import type { Incident } from '../../../domain/entities/incident.entity.js';
import type { MonitoredService } from '../../../domain/entities/service.entity.js';
export declare function formatIncidentOpenedMessage(service: Pick<MonitoredService, 'name' | 'url'>, incident: Pick<Incident, 'lastErrorMessage'>): string;
export declare function formatIncidentResolvedMessage(service: Pick<MonitoredService, 'name' | 'url'>, incident: Pick<Incident, 'startedAt' | 'resolvedAt'>): string;
