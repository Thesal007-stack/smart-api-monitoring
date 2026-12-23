"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { clearAccessToken } from "@/core/auth/auth-token";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { IncidentStatusBadge } from "@/features/incidents/components/incident-status-badge";
import { useIncidents } from "@/features/incidents/hooks/use-incidents";
import { IncidentStatus } from "@/gql/graphql";
import { AcmeEmptyPanel } from "@/shared/components/acme-empty-panel";
import { IncidentsTableSkeleton } from "@/shared/components/loading-skeletons";
import { apolloErrorMessage } from "@/shared/lib/form-errors";
import { formatCheckedAt } from "@/shared/lib/format-monitoring";

type FilterKey = "active" | "all" | "resolved";

function filterToStatus(filter: FilterKey): IncidentStatus | undefined {
  if (filter === "active") {
    return IncidentStatus.Open;
  }
  if (filter === "resolved") {
    return IncidentStatus.Resolved;
  }
  return undefined;
}

function parseFilter(raw: string | null): FilterKey {
  if (raw === "resolved" || raw === "all") {
    return raw;
  }
  return "active";
}

function FilterTabs({
  value,
  onChange,
}: {
  value: FilterKey;
  onChange: (next: FilterKey) => void;
}) {
  const items: { key: FilterKey; label: string }[] = [
    { key: "active", label: "Active" },
    { key: "all", label: "All" },
    { key: "resolved", label: "Resolved" },
  ];

  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Incident filters">
      {items.map((item) => {
        const active = item.key === value;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            className={
              active
                ? "acme-btn-primary acme-btn-primary--inline text-sm"
                : "acme-btn-ghost text-sm"
            }
            onClick={() => onChange(item.key)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function IncidentsList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = parseFilter(searchParams.get("filter"));
  const status = useMemo(() => filterToStatus(filter), [filter]);

  const { data, loading, error } = useIncidents({ status });

  useEffect(() => {
    if (!error) {
      return;
    }
    const message = error.message.toLowerCase();
    if (message.includes("unauthorized") || message.includes("unauthenticated")) {
      clearAccessToken();
      router.replace("/login?redirect=%2Fdashboard%2Fincidents");
    }
  }, [error, router]);

  function setFilter(next: FilterKey) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "active") {
      params.delete("filter");
    } else {
      params.set("filter", next);
    }
    const query = params.toString();
    router.replace(query ? `/dashboard/incidents?${query}` : "/dashboard/incidents");
  }

  const incidents = data?.incidents ?? [];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Incidents"
        description="Outages detected from consecutive probe failures. Open incidents clear after sustained recovery."
        action={<FilterTabs value={filter} onChange={setFilter} />}
      />

      {error ? (
        <p className="acme-callout-error" role="alert">
          {apolloErrorMessage(error)}
        </p>
      ) : null}

      {loading && !data ? (
        <IncidentsTableSkeleton />
      ) : incidents.length === 0 ? (
        <AcmeEmptyPanel
          title={
            filter === "active"
              ? "No active incidents"
              : filter === "resolved"
                ? "No resolved incidents yet"
                : "No incidents recorded"
          }
          description={
            filter === "active"
              ? "When a monitored API fails enough checks in a row, an incident opens here and optional Telegram alerts fire."
              : "Incidents appear after alert rules trigger on your monitored services."
          }
        >
          <Link href="/dashboard/services" className="acme-btn-primary acme-btn-primary--inline">
            View services
          </Link>
        </AcmeEmptyPanel>
      ) : (
        <div className="acme-card acme-table-wrap">
          <table className="acme-table">
            <caption className="sr-only">Service incidents</caption>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">Status</th>
                <th scope="col">Started</th>
                <th scope="col">Resolved</th>
                <th scope="col">Last error</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr key={incident.id}>
                  <td className="font-medium">
                    <Link
                      href={`/dashboard/services/${incident.serviceId}`}
                      className="acme-link"
                    >
                      {incident.serviceName}
                    </Link>
                  </td>
                  <td>
                    <IncidentStatusBadge status={incident.status} />
                  </td>
                  <td className="text-sm text-muted-foreground">
                    <time dateTime={incident.startedAt}>{formatCheckedAt(incident.startedAt)}</time>
                  </td>
                  <td className="text-sm text-muted-foreground">
                    <time dateTime={incident.resolvedAt ?? undefined}>
                      {formatCheckedAt(incident.resolvedAt)}
                    </time>
                  </td>
                  <td
                    className="max-w-xs truncate text-sm text-muted-foreground"
                    title={incident.lastErrorMessage ?? undefined}
                  >
                    {incident.lastErrorMessage ?? "—"}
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