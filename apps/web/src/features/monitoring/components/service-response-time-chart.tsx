"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMonitoringLatencyChart } from "@/features/monitoring/hooks/use-monitoring-latency-chart";
import {
  buildLatencyChartPoints,
  formatChartAxisTime,
} from "@/features/monitoring/lib/latency-chart-data";
import { StatsPeriod } from "@/gql/graphql";
import { AcmeEmptyPanel } from "@/shared/components/acme-empty-panel";
import { ChartAreaSkeleton, MetricCardsSkeleton } from "@/shared/components/loading-skeletons";
import { apolloErrorMessage } from "@/shared/lib/form-errors";
import { formatLatencyMs } from "@/shared/lib/format-monitoring";

type ServiceResponseTimeChartProps = {
  serviceId: string;
};

type PeriodOption = {
  value: StatsPeriod;
  label: string;
};

const PERIOD_OPTIONS: PeriodOption[] = [
  { value: StatsPeriod.Hours_24, label: "24h" },
  { value: StatsPeriod.Days_7, label: "7d" },
];

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[var(--acme-surface-border)] bg-[var(--acme-bg-elevated)] px-3 py-2">
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-acme-muted">{label}</p>
      <p className="mt-0.5 tabular-nums text-sm text-foreground/90">{value}</p>
    </div>
  );
}

type ChartTooltipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: { label: string; ms: number; success: boolean } }>;
};

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }
  const point = payload[0]?.payload;
  if (!point) {
    return null;
  }
  return (
    <div className="rounded-md border border-[var(--acme-surface-border)] bg-[var(--acme-bg-elevated)] px-3 py-2 text-xs shadow-lg">
      <p className="text-acme-muted">{point.label}</p>
      <p className="mt-1 tabular-nums font-medium text-foreground">
        {formatLatencyMs(point.ms)}
        {!point.success ? (
          <span className="ml-2 text-[var(--acme-danger)]">failed</span>
        ) : null}
      </p>
    </div>
  );
}

export function ServiceResponseTimeChart({ serviceId }: ServiceResponseTimeChartProps) {
  const [period, setPeriod] = useState<StatsPeriod>(StatsPeriod.Hours_24);
  const { data, loading, error } = useMonitoringLatencyChart(serviceId, period);

  const points = useMemo(() => {
    if (!data?.monitoringResults.items) {
      return [];
    }
    return buildLatencyChartPoints(data.monitoringResults.items, period);
  }, [data?.monitoringResults.items, period]);

  const stats = data?.latencyStats;

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <MetricCardsSkeleton count={3} />
        <ChartAreaSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <p className="acme-callout-error" role="alert">
        {apolloErrorMessage(error)}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Up to 100 most recent probes in the selected window.
        </p>
        <div
          className="inline-flex rounded-md border border-[var(--acme-surface-border)] p-0.5"
          role="group"
          aria-label="Chart time window"
        >
          {PERIOD_OPTIONS.map((option) => {
            const selected = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                className={`rounded px-3 py-1 font-mono text-xs transition-colors ${
                  selected
                    ? "bg-[var(--acme-accent-dim)] text-foreground"
                    : "text-acme-muted hover:text-foreground"
                }`}
                aria-pressed={selected}
                onClick={() => setPeriod(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {stats && stats.sampleCount > 0 ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <StatPill
            label="Avg (successful)"
            value={stats.averageMs != null ? formatLatencyMs(Math.round(stats.averageMs)) : "—"}
          />
          <StatPill label="P95" value={stats.p95Ms != null ? formatLatencyMs(stats.p95Ms) : "—"} />
          <StatPill label="P99" value={stats.p99Ms != null ? formatLatencyMs(stats.p99Ms) : "—"} />
        </div>
      ) : null}

      {points.length === 0 ? (
        <AcmeEmptyPanel
          className="py-8"
          title="No response-time data"
          description="Probes in this window will appear here once checks have run for the selected period."
        />
      ) : (
        <div className="acme-card p-4 pt-6">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid
                stroke="var(--acme-surface-border)"
                strokeDasharray="4 4"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                type="number"
                domain={["dataMin", "dataMax"]}
                tickFormatter={formatChartAxisTime}
                stroke="var(--acme-muted)"
                tick={{ fill: "var(--acme-muted)", fontSize: 11 }}
                minTickGap={24}
              />
              <YAxis
                dataKey="ms"
                stroke="var(--acme-muted)"
                tick={{ fill: "var(--acme-muted)", fontSize: 11 }}
                width={52}
                tickFormatter={(value: number) => `${value}`}
              />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="ms"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={(props) => {
                  const { cx, cy, payload } = props as {
                    cx?: number;
                    cy?: number;
                    payload?: { success: boolean };
                  };
                  if (cx == null || cy == null) {
                    return null;
                  }
                  const fill = payload?.success ? "var(--chart-1)" : "var(--acme-danger)";
                  return <circle cx={cx} cy={cy} r={3} fill={fill} stroke="none" />;
                }}
                activeDot={{ r: 5, fill: "var(--chart-1)" }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}