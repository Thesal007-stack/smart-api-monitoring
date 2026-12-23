import type { Incident } from '../../../domain/entities/incident.entity.js';
import type { MonitoredService } from '../../../domain/entities/service.entity.js';
import { incidentDowntimeMs } from '../../../shared/incident-duration.js';
import { formatDurationMs } from './format-duration.js';

export function formatIncidentOpenedMessage(
  service: Pick<MonitoredService, 'name' | 'url'>,
  incident: Pick<Incident, 'lastErrorMessage'>,
): string {
  const errorLine = incident.lastErrorMessage
    ? `\nLast error: ${incident.lastErrorMessage}`
    : '';
  return [
    '🚨 Incident opened',
    `Service: ${service.name}`,
    `URL: ${service.url}`,
    errorLine,
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatIncidentResolvedMessage(
  service: Pick<MonitoredService, 'name' | 'url'>,
  incident: Pick<Incident, 'startedAt' | 'resolvedAt'>,
): string {
  const downtime = incidentDowntimeMs(incident.startedAt, incident.resolvedAt);
  const downtimeLine =
    downtime === null ? '' : `\nDowntime: ${formatDurationMs(downtime)}`;
  return [
    '✅ Incident resolved',
    `Service: ${service.name}`,
    `URL: ${service.url}`,
    downtimeLine,
  ]
    .filter(Boolean)
    .join('\n');
}