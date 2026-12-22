export type LatencyStatsValues = {
  sampleCount: number;
  averageMs: number | null;
  p95Ms: number | null;
  p99Ms: number | null;
};

/** Uptime % from check counts; `null` when there are no checks in the window. */
export function computeUptimePercent(successful: number, total: number): number | null {
  if (total === 0) {
    return null;
  }
  return Math.round((successful / total) * 10_000) / 100;
}

/**
 * Nearest-rank percentile on a sorted ascending array (common SLA definition).
 * @param p Percentile in 0–100 (e.g. 95 for p95).
 */
export function percentileNearestRank(sortedAsc: number[], p: number): number {
  if (sortedAsc.length === 0) {
    throw new Error('percentile requires at least one value');
  }
  const rank = Math.ceil((p / 100) * sortedAsc.length);
  return sortedAsc[Math.min(rank - 1, sortedAsc.length - 1)];
}

/** Latency stats from successful probe response times (milliseconds). */
export function computeLatencyStats(responseTimesMs: number[]): LatencyStatsValues {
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