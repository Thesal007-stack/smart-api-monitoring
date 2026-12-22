export function computeUptimePercent(successful, total) {
    if (total === 0) {
        return null;
    }
    return Math.round((successful / total) * 10_000) / 100;
}
export function percentileNearestRank(sortedAsc, p) {
    if (sortedAsc.length === 0) {
        throw new Error('percentile requires at least one value');
    }
    const rank = Math.ceil((p / 100) * sortedAsc.length);
    return sortedAsc[Math.min(rank - 1, sortedAsc.length - 1)];
}
export function computeLatencyStats(responseTimesMs) {
    const sorted = [...responseTimesMs].sort((a, b) => a - b);
    const sampleCount = sorted.length;
    if (sampleCount === 0) {
        return { sampleCount: 0, averageMs: null, p95Ms: null, p99Ms: null };
    }
    const sum = sorted.reduce((acc, value) => acc + value, 0);
    const averageMs = Math.round((sum / sampleCount) * 100) / 100;
    return {
        sampleCount,
        averageMs,
        p95Ms: percentileNearestRank(sorted, 95),
        p99Ms: percentileNearestRank(sorted, 99),
    };
}
//# sourceMappingURL=monitoring-stats.js.map