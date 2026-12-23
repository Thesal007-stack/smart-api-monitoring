"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearAccessToken } from "@/core/auth/auth-token";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { ServiceResponseTimeChart } from "@/features/monitoring/components/service-response-time-chart";
import { ServiceUptimeCards } from "@/features/monitoring/components/service-uptime-cards";
import { ServiceChecksHistory } from "@/features/services/components/service-checks-history";
import { ServiceProbeStatusBadge } from "@/features/services/components/service-probe-status-badge";
import { useServiceOverview } from "@/features/services/hooks/use-service-overview";
import { ServiceDetailSkeleton } from "@/shared/components/loading-skeletons";
import { apolloErrorMessage } from "@/shared/lib/form-errors";
import { formatCheckedAt, formatLatencyMs } from "@/shared/lib/format-monitoring";

type ServiceDetailViewProps = {
  serviceId: string;
};

function TypeBadge({ type }: { type: string }) {
  const isGraphql = type === "GRAPHQL";
  return (
    <span className={isGraphql ? "acme-badge acme-badge--graphql" : "acme-badge acme-badge--rest"}>
      {isGraphql ? "GraphQL" : "REST"}
    </span>
  );
}

function countHeaderKeys(headersJson: string | null | undefined): number | null {
  if (!headersJson?.trim()) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(headersJson);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return Object.keys(parsed).length;
    }
  } catch {
    return null;
  }
  return null;
}

export function ServiceDetailView({ serviceId }: ServiceDetailViewProps) {
  const router = useRouter();
  const { data, loading, error } = useServiceOverview(serviceId);

  useEffect(() => {
    if (!error) {
      return;
    }
    const message = error.message.toLowerCase();
    if (message.includes("unauthorized") || message.includes("unauthenticated")) {
      clearAccessToken();
      router.replace(
        `/login?redirect=${encodeURIComponent(`/dashboard/services/${serviceId}`)}`,
      );
    }
  }, [error, router, serviceId]);

  if (loading && !data) {
    return <ServiceDetailSkeleton />;
  }

  if (error) {
    return (
      <p className="acme-callout-error" role="alert">
        {apolloErrorMessage(error)}
      </p>
    );
  }

  const service = data?.service;
  if (!service) {
    return (
      <p className="acme-status-muted">
        Service not found.{" "}
        <Link href="/dashboard/services" className="acme-link">
          Back to list
        </Link>
      </p>
    );
  }

  const headerCount = countHeaderKeys(service.headersJson);
  const latest = service.latestResult;

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title={service.name}
        description="Probe configuration and recent check history."
        action={
          <Link
            href={`/dashboard/services/${service.id}/edit`}
            className="acme-btn-primary acme-btn-primary--inline"
          >
            Edit settings
          </Link>
        }
      />

      <section className="acme-section">
        <h2 className="acme-section__title">Current status</h2>
        <dl className="acme-card grid gap-3 p-4 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-4 sm:col-span-2">
            <dt className="text-sm text-acme-muted">Probe</dt>
            <dd>
              <ServiceProbeStatusBadge
                isActive={service.isActive}
                success={latest?.success}
              />
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-sm text-acme-muted">Last latency</dt>
            <dd className="tabular-nums text-sm">{formatLatencyMs(latest?.responseTimeMs)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-sm text-acme-muted">Last check</dt>
            <dd className="text-sm text-foreground/90">
              <time dateTime={latest?.checkedAt ?? undefined}>
                {formatCheckedAt(latest?.checkedAt)}
              </time>
            </dd>
          </div>
          {latest && !latest.success && latest.errorMessage ? (
            <div className="flex flex-col gap-1 border-t border-[var(--acme-surface-border)] pt-3 sm:col-span-2">
              <dt className="text-sm text-acme-muted">Last error</dt>
              <dd className="font-mono text-xs text-[var(--acme-danger)]">{latest.errorMessage}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section className="acme-section">
        <h2 className="acme-section__title">Uptime</h2>
        <ServiceUptimeCards uptime24h={service.uptime24h} uptime7d={service.uptime7d} />
      </section>

      <section className="acme-section">
        <h2 className="acme-section__title">Response time</h2>
        <ServiceResponseTimeChart serviceId={service.id} />
      </section>

      <section className="acme-section">
        <h2 className="acme-section__title">Configuration</h2>
        <dl className="acme-card grid gap-3 p-4 font-mono text-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <dt className="text-acme-muted">type</dt>
            <dd>
              <TypeBadge type={service.type} />
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-acme-muted">active</dt>
            <dd>{service.isActive ? "yes" : "paused"}</dd>
          </div>
          <div className="flex flex-col gap-1 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-acme-muted">url</dt>
            <dd className="break-all text-foreground/90">{service.url}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-acme-muted">method</dt>
            <dd>{service.method}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-acme-muted">interval</dt>
            <dd>{service.intervalSeconds}s</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-acme-muted">timeout</dt>
            <dd>{service.timeoutMs} ms</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3">
            <dt className="text-acme-muted">headers</dt>
            <dd>
              {headerCount == null
                ? "none"
                : `${headerCount} header${headerCount === 1 ? "" : "s"}`}
            </dd>
          </div>
          {service.type === "GRAPHQL" && service.graphqlQuery ? (
            <div className="flex flex-col gap-1 border-t border-[var(--acme-surface-border)] pt-3">
              <dt className="text-acme-muted">graphql_query</dt>
              <dd className="max-h-32 overflow-auto whitespace-pre-wrap break-all text-xs text-foreground/90">
                {service.graphqlQuery}
              </dd>
            </div>
          ) : null}
          {service.type === "REST" && service.body ? (
            <div className="flex flex-col gap-1 border-t border-[var(--acme-surface-border)] pt-3">
              <dt className="text-acme-muted">body</dt>
              <dd className="max-h-32 overflow-auto whitespace-pre-wrap break-all text-xs text-foreground/90">
                {service.body}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section className="acme-section">
        <h2 className="acme-section__title">Check history</h2>
        <ServiceChecksHistory serviceId={service.id} serviceName={service.name} />
      </section>
    </div>
  );
}