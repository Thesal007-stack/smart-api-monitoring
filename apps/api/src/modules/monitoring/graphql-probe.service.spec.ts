import { describe, expect, it, vi } from 'vitest';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import type { MonitoredService } from '../../domain/entities/service.entity.js';
import { SsrfGuard } from '../../shared/ssrf-guard.js';
import { GraphqlProbeService } from './graphql-probe.service.js';

function graphqlService(overrides: Partial<MonitoredService> = {}): MonitoredService {
  return {
    id: 'svc-gql',
    name: 'Graph',
    type: ServiceType.GRAPHQL,
    url: 'https://1.1.1.1/graphql',
    method: 'POST',
    headers: { Authorization: 'Bearer token' },
    body: null,
    graphqlQuery: '{ __typename }',
    intervalSeconds: 60,
    timeoutMs: 8000,
    isActive: true,
    user: { id: 'user-1' } as MonitoredService['user'],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('GraphqlProbeService', () => {
  it('POSTs JSON query with merged headers and timeout', async () => {
    const requestFn = vi.fn().mockResolvedValue({
      status: 200,
      data: { data: { __typename: 'Query' } },
    });
    vi.spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved').mockResolvedValue(
      new URL('https://1.1.1.1/graphql'),
    );

    const probe = new GraphqlProbeService(requestFn);
    const outcome = await probe.probe(graphqlService());

    expect(outcome.success).toBe(true);
    expect(outcome.statusCode).toBe(200);
    expect(outcome.errorMessage).toBeNull();
    expect(requestFn).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        timeout: 8000,
        data: { query: '{ __typename }' },
        headers: expect.objectContaining({
          Authorization: 'Bearer token',
          'Content-Type': 'application/json',
        }),
      }),
    );
  });

  it('fails when GraphQL errors[] is present on HTTP 200', async () => {
    const requestFn = vi.fn().mockResolvedValue({
      status: 200,
      data: { errors: [{ message: 'Unauthorized' }] },
    });
    vi.spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved').mockResolvedValue(
      new URL('https://1.1.1.1/graphql'),
    );

    const probe = new GraphqlProbeService(requestFn);
    const outcome = await probe.probe(graphqlService());

    expect(outcome.success).toBe(false);
    expect(outcome.statusCode).toBe(200);
    expect(outcome.errorMessage).toBe('graphql_errors');
  });

  it('fails on non-2xx HTTP', async () => {
    const requestFn = vi.fn().mockResolvedValue({ status: 502, data: '' });
    vi.spyOn(SsrfGuard, 'assertAllowedProbeUrlResolved').mockResolvedValue(
      new URL('https://1.1.1.1/graphql'),
    );

    const outcome = await new GraphqlProbeService(requestFn).probe(graphqlService());

    expect(outcome.success).toBe(false);
    expect(outcome.errorMessage).toBe('HTTP 502');
  });

  it('requires a graphql query', async () => {
    const requestFn = vi.fn();
    const outcome = await new GraphqlProbeService(requestFn).probe(
      graphqlService({ graphqlQuery: '   ' }),
    );

    expect(outcome.errorMessage).toBe('missing_graphql_query');
    expect(requestFn).not.toHaveBeenCalled();
  });
});