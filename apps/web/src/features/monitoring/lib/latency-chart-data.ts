import type { StatsPeriod } from "@/gql/graphql";
import { formatCheckedAt } from "@/shared/lib/format-monitoring";

const WINDOW_MS: Record<StatsPeriod, number> = {
  HOURS_24: 24 * 60 * 60 * 1000,
  DAYS_7: 7 * 24 * 60 * 60 * 1000,
};

export type LatencyChartPoint = {
  time: number;
  ms: number;
  success: boolean;
  label: string;
};

export type LatencyChartSample = {
  checkedAt: string;
  responseTimeMs: number;
  success: boolean;
};

export function buildLatencyChartPoints(
  items: LatencyChartSample[],
  period: StatsPeriod,
): LatencyChartPoint[] {
  const since = Date.now() - WINDOW_MS[period];
  return items
    .filter((item) => new Date(item.checkedAt).getTime() >= since)
    .sort(
      (a, b) => new Date(a.checkedAt).getTime() - new Date(b.checkedAt).getTime(),
    )
    .map((item) => ({
      time: new Date(item.checkedAt).getTime(),
      ms: item.responseTimeMs,
      success: item.success,
      label: formatCheckedAt(item.checkedAt),
    }));
}

export function formatChartAxisTime(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}