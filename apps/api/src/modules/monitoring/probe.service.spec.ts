import { describe, expect, it, vi } from 'vitest';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import type { MonitoredService } from '../../domain/entities/service.entity.js';
import { GraphqlProbeService } from './graphql-probe.service.js';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';
import { ProbeService } from './probe.service.js';
import { RestProbeService } from './rest-probe.service.js';

const okOutcome: ProbeOutcome = {
  success: true,
  statusCode: 200,
  responseTimeMs: 12,
  errorMessage: null,
};

function baseService(type: ServiceType): MonitoredService {
  return {
    id: 'svc-1',
    name: 'Target',
    type,
    url: 'https://1.1.1.1',
    method: type === ServiceType.GRAPHQL ? 'POST' : 'GET',
    headers: null,
    body: null,
    graphqlQuery: type === ServiceType.GRAPHQL ? '{ __typename }' : null,
    intervalSeconds: 60,
    timeoutMs: 10_000,
    isActive: true,
    user: { id: 'u1' } as MonitoredService['user'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

describe('ProbeService', () => {
  it('delegates REST services to RestProbeService', async () => {
    const restProbe = { probe: vi.fn().mockResolvedValue(okOutcome) };
    const graphqlProbe = { probe: vi.fn() };

    const facade = new ProbeService(
      restProbe as unknown as RestProbeService,
      graphqlProbe as unknown as GraphqlProbeService,
    );

    const service = baseService(ServiceType.REST);
    const result = await facade.probe(service);

    expect(result).toEqual(okOutcome);
    expect(restProbe.probe).toHaveBeenCalledWith(service);
    expect(graphqlProbe.probe).not.toHaveBeenCalled();
  });

  it('delegates GRAPHQL services to GraphqlProbeService', async () => {
    const restProbe = { probe: vi.fn() };
    const graphqlProbe = { probe: vi.fn().mockResolvedValue(okOutcome) };

    const facade = new ProbeService(
      restProbe as unknown as RestProbeService,
      graphqlProbe as unknown as GraphqlProbeService,
    );

    const service = baseService(ServiceType.GRAPHQL);
    const result = await facade.probe(service);

    expect(result).toEqual(okOutcome);
    expect(graphqlProbe.probe).toHaveBeenCalledWith(service);
    expect(restProbe.probe).not.toHaveBeenCalled();
  });
});