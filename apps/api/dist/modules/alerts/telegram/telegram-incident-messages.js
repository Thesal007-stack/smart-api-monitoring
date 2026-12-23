import { incidentDowntimeMs } from '../../../shared/incident-duration.js';
import { formatDurationMs } from './format-duration.js';
export function formatIncidentOpenedMessage(service, incident) {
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
export function formatIncidentResolvedMessage(service, incident) {
    const downtime = incidentDowntimeMs(incident.startedAt, incident.resolvedAt);
    const downtimeLine = downtime === null ? '' : `\nDowntime: ${formatDurationMs(downtime)}`;
    return [
        '✅ Incident resolved',
        `Service: ${service.name}`,
        `URL: ${service.url}`,
        downtimeLine,
    ]
        .filter(Boolean)
        .join('\n');
}
//# sourceMappingURL=telegram-incident-messages.js.map