"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { MetricCardsSkeleton } from "@/shared/components/loading-skeletons";

type DashboardSummaryCardsProps = {
  totalServices: number | null;
  healthyCount: number | null;
  unhealthyCount: number | null;
  loading: boolean;
};

export function DashboardSummaryCards({
  totalServices,
  healthyCount,
  unhealthyCount,
  loading,
}: DashboardSummaryCardsProps) {
  const isInitialLoad =
    loading && totalServices === null && healthyCount === null && unhealthyCount === null;

  if (isInitialLoad) {
    return <MetricCardsSkeleton count={3} />;
  }

  const cards = [
    {
      title: "Monitored APIs",
      value: String(totalServices ?? 0),
      valueClass: "text-foreground",
    },
    {
      title: "Healthy",
      value: String(healthyCount ?? 0),
      valueClass: "text-[var(--acme-ok)]",
    },
    {
      title: "Unhealthy",
      value: String(unhealthyCount ?? 0),
      valueClass: "text-[var(--acme-danger)]",
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.title} className="border-[var(--acme-surface-border)] bg-[var(--acme-surface)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={cn("font-display text-3xl font-semibold tabular-nums", card.valueClass)}>
              {card.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}