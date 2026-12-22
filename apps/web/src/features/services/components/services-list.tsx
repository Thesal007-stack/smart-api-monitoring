"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearAccessToken } from "@/core/auth/auth-token";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { ServiceRowActions } from "@/features/services/components/service-row-actions";
import { useServices } from "@/features/services/hooks/use-services";
import { apolloErrorMessage } from "@/shared/lib/form-errors";

function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span className={active ? "acme-badge acme-badge--ok" : "acme-badge acme-badge--muted"}>
      {active ? "Active" : "Paused"}
    </span>
  );
}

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

  if (loading && !data) {
    return <p className="acme-status-muted" role="status">Loading services…</p>;
  }

  if (error) {
    return (
      <p className="acme-callout-error" role="alert">
        {apolloErrorMessage(error)}
      </p>
    );
  }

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

      {services.length === 0 ? (
        <p className="acme-empty">
          No services yet.{" "}
          <Link href="/dashboard/services/new" className="acme-link">
            Register your first API
          </Link>
          .
        </p>
      ) : (
        <div className="acme-card acme-table-wrap">
          <table className="acme-table">
            <caption className="sr-only">Your monitored services</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Type</th>
                <th scope="col">URL</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}>
                  <td className="font-medium">{service.name}</td>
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
                    <ActiveBadge active={service.isActive} />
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