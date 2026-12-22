export type LatencyStatsValues = {
    sampleCount: number;
    averageMs: number | null;
    p95Ms: number | null;
    p99Ms: number | null;
};
export declare function computeUptimePercent(successful: number, total: number): number | null;
export declare function percentileNearestRank(sortedAsc: number[], p: number): number;
export declare function computeLatencyStats(responseTimesMs: number[]): LatencyStatsValues;
