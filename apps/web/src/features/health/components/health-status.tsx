"use client";

import { useHealth } from "@/features/health/hooks/use-health";
import { HealthStatusSkeleton } from "@/shared/components/loading-skeletons";

export function HealthStatus() {
  const { data, loading, error } = useHealth();

  if (loading) {
    return <HealthStatusSkeleton />;
  }

  if (error) {
    return (
      <p className="acme-callout-error" role="alert">
        GraphQL error: {error.message}
      </p>
    );
  }

  const health = data?.health;
  if (!health) {
    return <p className="acme-status-muted">No health data returned.</p>;
  }

  const ok = health.status.toLowerCase() === "ok";

  return (
    <dl className="acme-card grid gap-3 p-4 font-mono text-sm">
      <div className="flex items-center justify-between gap-4">
        <dt className="text-acme-muted">status</dt>
        <dd>
          <span className={ok ? "acme-badge acme-badge--ok" : "acme-badge acme-badge--muted"}>
            {health.status}
          </span>
        </dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
        <dt className="text-acme-muted">timestamp</dt>
        <dd className="text-foreground/90">{health.timestamp}</dd>
      </div>
    </dl>
  );
}