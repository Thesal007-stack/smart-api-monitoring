"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearAccessToken } from "@/core/auth/auth-token";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { ServiceProbeStatusBadge } from "@/features/services/components/service-probe-status-badge";
import { ServiceRowActions } from "@/features/services/components/service-row-actions";
import { useServices } from "@/features/services/hooks/use-services";
import { AcmeEmptyPanel } from "@/shared/components/acme-empty-panel";
import { ServicesTableSkeleton } from "@/shared/components/loading-skeletons";
import { apolloErrorMessage } from "@/shared/lib/form-errors";
import { formatCheckedAt, formatLatencyMs } from "@/shared/lib/format-monitoring";

function TypeBadge({ type }: { type: string }) {
  const isGraphql = type === "GRAPHQL";
  return (
    <span className={isGraphql ? "acme-badge acme-badge--graphql" : "acme-badge acme-badge--rest"}>
      {isGraphql ? "GraphQL" : "REST"}
    </span>
  );
}

export function ServicesList() {
  const router = useRouter();
  const { data, loading, error } = useServices();

  useEffect(() => {
    if (!error) {
      return;
    }
    const message = error.message.toLowerCase();
    if (message.includes("unauthorized") || message.includes("unauthenticated")) {
      clearAccessToken();
      router.replace("/login?redirect=%2Fdashboard%2Fservices");
    }
  }, [error, router]);

  const services = data?.services ?? [];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Services"
        description="Monitored REST and GraphQL endpoints on your account."
        action={
          <Link href="/dashboard/services/new" className="acme-btn-primary acme-btn-primary--inline">
            Add service
          </Link>
        }
      />

      {error ? (
        <p className="acme-callout-error" role="alert">
          {apolloErrorMessage(error)}
        </p>
      ) : null}

      {loading && !data ? (
        <ServicesTableSkeleton />
      ) : services.length === 0 ? (
        <AcmeEmptyPanel
          title="No monitored APIs yet"
          description="Register a REST or GraphQL endpoint to start interval health checks and see status on the dashboard."
        >
          <Link href="/dashboard/services/new" className="acme-btn-primary acme-btn-primary--inline">
            Register your first API
          </Link>
        </AcmeEmptyPanel>
      ) : (
        <div className="acme-card acme-table-wrap">
          <table className="acme-table">
            <caption className="sr-only">Your monitored services</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Type</th>
                <th scope="col">URL</th>
                <th scope="col">Probe</th>
                <th scope="col">Latency</th>
                <th scope="col">Last check</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}>
                  <td className="font-medium">
                    <Link href={`/dashboard/services/${service.id}`} className="acme-link">
                      {service.name}
                    </Link>
                  </td>
                  <td>
                    <TypeBadge type={service.type} />
                  </td>
                  <td
                    className="max-w-xs truncate font-mono text-xs text-acme-muted"
                    title={service.url}
                  >
                    {service.url}
                  </td>
                  <td>
                    <ServiceProbeStatusBadge
                      isActive={service.isActive}
                      success={service.latestResult?.success}
                    />
                  </td>
                  <td className="tabular-nums text-sm text-foreground/90">
                    {formatLatencyMs(service.latestResult?.responseTimeMs)}
                  </td>
                  <td className="text-sm text-muted-foreground">
                    <time dateTime={service.latestResult?.checkedAt ?? undefined}>
                      {formatCheckedAt(service.latestResult?.checkedAt)}
                    </time>
                  </td>
                  <td>
                    <ServiceRowActions serviceId={service.id} serviceName={service.name} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}