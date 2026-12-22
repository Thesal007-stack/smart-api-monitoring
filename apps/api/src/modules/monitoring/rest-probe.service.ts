import { Injectable, Optional } from '@nestjs/common';
import axios, { type AxiosRequestConfig, type Method } from 'axios';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import type { MonitoredService } from '../../domain/entities/service.entity.js';
import { SsrfGuard } from '../../shared/ssrf-guard.js';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';
import {
  type AxiosRequestFn,
  axiosProbeFailure,
  httpSuccess,
  probeFailure,
  redirectTargetUrl,
  ssrfProbeFailure,
} from './probe-http.util.js';

/** HTTP methods that must not send a request body. */
const BODYLESS_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

@Injectable()
export class RestProbeService {
  private readonly requestFn: AxiosRequestFn;

  constructor(@Optional() requestFn?: AxiosRequestFn) {
    this.requestFn = requestFn ?? axios.request.bind(axios);
  }

  async probe(service: MonitoredService): Promise<ProbeOutcome> {
    const started = performance.now();

    if (service.type !== ServiceType.REST) {
      return probeFailure(started, {
        statusCode: null,
        errorMessage: 'Not a REST service',
      });
    }

    try {
      await SsrfGuard.assertAllowedProbeUrlResolved(service.url);
    } catch {
      return ssrfProbeFailure(started);
    }

    const method = service.method.toUpperCase();
    const config: AxiosRequestConfig = {
      url: service.url,
      method: method as Method,
      headers: service.headers ?? undefined,
      data: requestBody(method, service.body),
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
      const success = httpSuccess(statusCode);

      return {
        success,
        statusCode,
        responseTimeMs: Math.max(0, Math.round(performance.now() - started)),
        errorMessage: success ? null : `HTTP ${statusCode}`,
      };
    } catch (error) {
      return axiosProbeFailure(started, error);
    }
  }
}

function requestBody(method: string, body: string | null): string | undefined {
  if (BODYLESS_METHODS.has(method) || body === null || body === '') {
    return undefined;
  }
  return body;
}