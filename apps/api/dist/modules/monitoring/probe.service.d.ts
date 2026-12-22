import type { MonitoredService } from '../../domain/entities/service.entity.js';
import { GraphqlProbeService } from './graphql-probe.service.js';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';
import { RestProbeService } from './rest-probe.service.js';
export declare class ProbeService {
    private readonly restProbe;
    private readonly graphqlProbe;
    constructor(restProbe: RestProbeService, graphqlProbe: GraphqlProbeService);
    probe(service: MonitoredService): Promise<ProbeOutcome>;
}
