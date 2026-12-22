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
import { axiosProbeFailure, httpSuccess, probeFailure, redirectTargetUrl, ssrfProbeFailure, } from './probe-http.util.js';
const BODYLESS_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
let RestProbeService = class RestProbeService {
    requestFn;
    constructor(requestFn) {
        this.requestFn = requestFn ?? axios.request.bind(axios);
    }
    async probe(service) {
        const started = performance.now();
        if (service.type !== ServiceType.REST) {
            return probeFailure(started, {
                statusCode: null,
                errorMessage: 'Not a REST service',
            });
        }
        try {
            await SsrfGuard.assertAllowedProbeUrlResolved(service.url);
        }
        catch {
            return ssrfProbeFailure(started);
        }
        const method = service.method.toUpperCase();
        const config = {
            url: service.url,
            method: method,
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
        }
        catch (error) {
            return axiosProbeFailure(started, error);
        }
    }
};
RestProbeService = __decorate([
    Injectable(),
    __param(0, Optional()),
    __metadata("design:paramtypes", [Function])
], RestProbeService);
export { RestProbeService };
function requestBody(method, body) {
    if (BODYLESS_METHODS.has(method) || body === null || body === '') {
        return undefined;
    }
    return body;
}
//# sourceMappingURL=rest-probe.service.js.map