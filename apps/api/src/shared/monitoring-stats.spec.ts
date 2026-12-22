import { describe, expect, it } from 'vitest';
import {
  computeLatencyStats,
  computeUptimePercent,
  percentileNearestRank,
} from './monitoring-stats.js';

describe('computeUptimePercent', () => {
  it('returns null when there are no checks', () => {
    expect(computeUptimePercent(0, 0)).toBeNull();
  });

  it('computes percentage with two decimal places', () => {
    expect(computeUptimePercent(9, 10)).toBe(90);
    expect(computeUptimePercent(1, 3)).toBe(33.33);
  });
});

describe('percentileNearestRank', () => {
  it('returns the nearest-rank value', () => {
    const data = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    expect(percentileNearestRank(data, 50)).toBe(50);
    expect(percentileNearestRank(data, 95)).toBe(100);
    expect(percentileNearestRank(data, 99)).toBe(100);
  });
});

describe('computeLatencyStats', () => {
  it('returns null metrics when there are no samples', () => {
    expect(computeLatencyStats([])).toEqual({
      sampleCount: 0,
      averageMs: null,
      p95Ms: null,
      p99Ms: null,
    });
  });

  it('computes avg, p95, and p99 on fixture data', () => {
    const times = Array.from({ length: 100 }, (_, index) => index + 1);
    const stats = computeLatencyStats(times);
    expect(stats.sampleCount).toBe(100);
    expect(stats.averageMs).toBe(50.5);
    expect(stats.p95Ms).toBe(95);
    expect(stats.p99Ms).toBe(99);
  });
});