import { registerEnumType } from '@nestjs/graphql';
import { IncidentStatus as DomainIncidentStatus } from '../../domain/entities/incident-status.enum.js';
export { DomainIncidentStatus as IncidentStatus };
registerEnumType(DomainIncidentStatus, {
    name: 'IncidentStatus',
    description: 'Outage lifecycle state',
});
//# sourceMappingURL=incident-status.enum.js.map