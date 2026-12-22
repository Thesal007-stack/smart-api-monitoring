var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Injectable, Optional } from '@nestjs/common';
import axios from 'axios';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { SsrfGuard } from '../../shared/ssrf-guard.js';
import { axiosProbeFailure, elapsedMs, httpSuccess, probeFailure, redirectTargetUrl, ssrfProbeFailure, } from './probe-http.util.js';
let GraphqlProbeService = class GraphqlProbeService {
    requestFn;
    constructor(requestFn) {
        this.requestFn = requestFn ?? axios.request.bind(axios);
    }
    async probe(service) {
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
        }
        catch {
            return ssrfProbeFailure(started);
        }
        const config = {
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
        }
        catch (error) {
            return axiosProbeFailure(started, error);
        }
    }
};
GraphqlProbeService = __decorate([
    Injectable(),
    __param(0, Optional()),
    __metadata("design:paramtypes", [Function])
], GraphqlProbeService);
export { GraphqlProbeService };
function parseGraphqlPayload(data) {
    let body = data;
    if (typeof data === 'string') {
        try {
            body = JSON.parse(data);
        }
        catch {
            return 'invalid';
        }
    }
    if (typeof body !== 'object' || body === null) {
        return 'invalid';
    }
    const errors = body.errors;
    if (Array.isArray(errors) && errors.length > 0) {
        return 'errors';
    }
    return 'ok';
}
//# sourceMappingURL=graphql-probe.service.js.map