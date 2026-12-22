import { Injectable, Optional } from '@nestjs/common';
import axios, { type AxiosRequestConfig } from 'axios';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import type { MonitoredService } from '../../domain/entities/service.entity.js';
import { SsrfGuard } from '../../shared/ssrf-guard.js';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';
import {
  type AxiosRequestFn,
  axiosProbeFailure,
  elapsedMs,
  httpSuccess,
  probeFailure,
  redirectTargetUrl,
  ssrfProbeFailure,
} from './probe-http.util.js';

type GraphqlParseResult = 'ok' | 'errors' | 'invalid';

@Injectable()
export class GraphqlProbeService {
  private readonly requestFn: AxiosRequestFn;

  constructor(@Optional() requestFn?: AxiosRequestFn) {
    this.requestFn = requestFn ?? axios.request.bind(axios);
  }

  async probe(service: MonitoredService): Promise<ProbeOutcome> {
    const started = performance.now();

    if (service.type !== ServiceType.GRAPHQL) {
      return probeFailure(started, {
        statusCode: null,
        errorMessage: 'Not a GraphQL service',
      });
    }

    const query = service.graphqlQuery?.trim();
    if (!query) {
      return probeFailure(started, {
        statusCode: null,
        errorMessage: 'missing_graphql_query',
      });
    }

    try {
      await SsrfGuard.assertAllowedProbeUrlResolved(service.url);
    } catch {
      return ssrfProbeFailure(started);
    }

    const config: AxiosRequestConfig = {
      url: service.url,
      method: 'POST',
      headers: {
        ...service.headers,
        'Content-Type': 'application/json',
      },
      data: { query },
      timeout: service.timeoutMs,
      maxRedirects: 5,
      validateStatus: () => true,
      beforeRedirect: (options) => {
        SsrfGuard.assertAllowedProbeUrl(redirectTargetUrl(options));
      },
    };

    try {
      const response = await this.requestFn(config);
      const statusCode = response.status;
      const responseTimeMs = elapsedMs(started);

      if (!httpSuccess(statusCode)) {
        return {
          success: false,
          statusCode,
          responseTimeMs,
          errorMessage: `HTTP ${statusCode}`,
        };
      }

      const parsed = parseGraphqlPayload(response.data);
      if (parsed === 'invalid') {
        return {
          success: false,
          statusCode,
          responseTimeMs,
          errorMessage: 'invalid_graphql_response',
        };
      }

      if (parsed === 'errors') {
        return {
          success: false,
          statusCode,
          responseTimeMs,
          errorMessage: 'graphql_errors',
        };
      }

      return {
        success: true,
        statusCode,
        responseTimeMs,
        errorMessage: null,
      };
    } catch (error) {
      return axiosProbeFailure(started, error);
    }
  }
}

function parseGraphqlPayload(data: unknown): GraphqlParseResult {
  let body: unknown = data;

  if (typeof data === 'string') {
    try {
      body = JSON.parse(data);
    } catch {
      return 'invalid';
    }
  }

  if (typeof body !== 'object' || body === null) {
    return 'invalid';
  }

  const errors = (body as { errors?: unknown }).errors;
  if (Array.isArray(errors) && errors.length > 0) {
    return 'errors';
  }

  return 'ok';
}