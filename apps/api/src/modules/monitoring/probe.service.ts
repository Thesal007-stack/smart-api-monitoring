import { Injectable } from '@nestjs/common';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import type { MonitoredService } from '../../domain/entities/service.entity.js';
import { GraphqlProbeService } from './graphql-probe.service.js';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';
import { RestProbeService } from './rest-probe.service.js';

/** Facade: pick REST vs GraphQL probe by service type (P4-T06). */
@Injectable()
export class ProbeService {
  constructor(
    private readonly restProbe: RestProbeService,
    private readonly graphqlProbe: GraphqlProbeService,
  ) {}

  probe(service: MonitoredService): Promise<ProbeOutcome> {
    if (service.type === ServiceType.GRAPHQL) {
      return this.graphqlProbe.probe(service);
    }
    return this.restProbe.probe(service);
  }
}