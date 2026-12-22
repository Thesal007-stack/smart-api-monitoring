import type { MonitoredService } from '../../domain/entities/service.entity.js';
import type { ProbeOutcome } from '../../shared/probe-outcome.js';
import { type AxiosRequestFn } from './probe-http.util.js';
export declare class GraphqlProbeService {
    private readonly requestFn;
    constructor(requestFn?: AxiosRequestFn);
    probe(service: MonitoredService): Promise<ProbeOutcome>;
}
