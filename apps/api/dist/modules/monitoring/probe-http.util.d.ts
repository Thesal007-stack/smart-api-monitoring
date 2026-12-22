import { type AxiosRequestConfig } from 'axios';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';
export declare const HTTP_SUCCESS_MIN = 200;
export declare const HTTP_SUCCESS_MAX = 299;
export type AxiosRequestFn = <T = unknown>(config: AxiosRequestConfig) => Promise<{
    status: number;
    data: T;
}>;
export declare function redirectTargetUrl(options: Record<string, unknown>): string;
export declare function elapsedMs(started: number): number;
export declare function probeFailure(started: number, opts: {
    statusCode: number | null;
    errorMessage: string;
}): ProbeOutcome;
export declare function ssrfProbeFailure(started: number): ProbeOutcome;
export declare function axiosProbeFailure(started: number, error: unknown): ProbeOutcome;
export declare function httpSuccess(statusCode: number): boolean;
