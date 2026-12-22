"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { clearAccessToken } from "@/core/auth/auth-token";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { HealthStatus } from "@/features/health/components/health-status";
import { useMe } from "@/features/auth/hooks/use-me";
import { useServices } from "@/features/services/hooks/use-services";
import { apolloErrorMessage } from "@/shared/lib/form-errors";

export function DashboardHome() {
  const router = useRouter();
  const { data: meData, loading: meLoading, error: meError } = useMe();
  const { data: servicesData, loading: servicesLoading } = useServices();

  useEffect(() => {
    if (!meError) {
      return;
    }
    const message = meError.message.toLowerCase();
    if (message.includes("unauthorized") || message.includes("unauthenticated")) {
      clearAccessToken();
      router.replace("/login?redirect=%2Fdashboard");
    }
  }, [meError, router]);

  const stats = useMemo(() => {
    const services = servicesData?.services ?? [];
    const active = services.filter((s) => s.isActive).length;
    return { total: services.length, active, paused: services.length - active };
  }, [servicesData]);

  if (meLoading) {
    return <p className="acme-status-muted" role="status">Loading your account…</p>;
  }

  if (meError) {
    return (
      <p className="acme-callout-error" role="alert">
        {apolloErrorMessage(meError)}
      </p>
    );
  }

  const user = meData?.me;
  if (!user) {
    return <p className="acme-status-muted">No user data returned.</p>;
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title="Overview"
        description={`Signed in as ${user.email} · ${user.role}`}
        action={
          <Link href="/dashboard/services/new" className="acme-btn-primary acme-btn-primary--inline">
            Register API
          </Link>
        }
      />

      <div className="acme-stat-grid">
        <div className="acme-card acme-stat">
          <p className="acme-stat__label">Services</p>
          <p className="acme-stat__value">
            {servicesLoading && !servicesData ? "—" : stats.total}
          </p>
        </div>
        <div className="acme-card acme-stat">
          <p className="acme-stat__label">Active probes</p>
          <p className="acme-stat__value text-[var(--acme-ok)]">
            {servicesLoading && !servicesData ? "—" : stats.active}
          </p>
        </div>
        <div className="acme-card acme-stat">
          <p className="acme-stat__label">Paused</p>
          <p className="acme-stat__value text-acme-muted">
            {servicesLoading && !servicesData ? "—" : stats.paused}
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="acme-section__title">Platform health</h2>
        <HealthStatus />
      </section>

      <section className="acme-card p-5">
        <h2 className="acme-section__title">Quick paths</h2>
        <ul className="mt-4 space-y-2 text-sm">
          <li>
            <Link href="/dashboard/services" className="acme-link">
              View all monitored endpoints →
            </Link>
          </li>
          <li>
            <Link href="/dashboard/services/new" className="acme-link">
              Add a REST or GraphQL target →
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}