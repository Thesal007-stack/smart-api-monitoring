import { isAxiosError } from 'axios';
import { SsrfBlockedError } from '../../shared/ssrf-guard.js';
export const HTTP_SUCCESS_MIN = 200;
export const HTTP_SUCCESS_MAX = 299;
export function redirectTargetUrl(options) {
    if (typeof options.href === 'string') {
        return options.href;
    }
    const protocol = typeof options.protocol === 'string' ? options.protocol : 'http:';
    const host = typeof options.host === 'string'
        ? options.host
        : typeof options.hostname === 'string'
            ? options.hostname
            : '';
    const path = typeof options.path === 'string' ? options.path : '/';
    return `${protocol}//${host}${path}`;
}
export function elapsedMs(started) {
    return Math.max(0, Math.round(performance.now() - started));
}
export function probeFailure(started, opts) {
    return {
        success: false,
        statusCode: opts.statusCode,
        responseTimeMs: elapsedMs(started),
        errorMessage: opts.errorMessage,
    };
}
export function ssrfProbeFailure(started) {
    return probeFailure(started, { statusCode: null, errorMessage: 'ssrf_blocked' });
}
export function axiosProbeFailure(started, error) {
    if (error instanceof SsrfBlockedError) {
        return ssrfProbeFailure(started);
    }
    if (isAxiosError(error)) {
        if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
            return probeFailure(started, { statusCode: null, errorMessage: 'timeout' });
        }
        if (error.response) {
            const statusCode = error.response.status;
            const success = statusCode >= HTTP_SUCCESS_MIN && statusCode <= HTTP_SUCCESS_MAX;
            return {
                success,
                statusCode,
                responseTimeMs: elapsedMs(started),
                errorMessage: success ? null : `HTTP ${statusCode}`,
            };
        }
        return probeFailure(started, {
            statusCode: null,
            errorMessage: error.message || 'request_failed',
        });
    }
    const message = error instanceof Error ? error.message : 'request_failed';
    return probeFailure(started, { statusCode: null, errorMessage: message });
}
export function httpSuccess(statusCode) {
    return statusCode >= HTTP_SUCCESS_MIN && statusCode <= HTTP_SUCCESS_MAX;
}
//# sourceMappingURL=probe-http.util.js.map