"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearAccessToken } from "@/core/auth/auth-token";
import { DashboardSummaryCards } from "@/features/dashboard/components/dashboard-summary-cards";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard-summary";
import { HealthStatus } from "@/features/health/components/health-status";
import { useMe } from "@/features/auth/hooks/use-me";
import { MetricCardsSkeleton, PageHeaderSkeleton } from "@/shared/components/loading-skeletons";
import { apolloErrorMessage } from "@/shared/lib/form-errors";

export function DashboardHome() {
  const router = useRouter();
  const { data: meData, loading: meLoading, error: meError } = useMe();
  const { data: summaryData, loading: summaryLoading, error: summaryError } =
    useDashboardSummary();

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

  if (meLoading) {
    return (
      <div className="space-y-8">
        <PageHeaderSkeleton />
        <MetricCardsSkeleton count={3} />
      </div>
    );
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

      {summaryError ? (
        <p className="acme-callout-error" role="alert">
          {apolloErrorMessage(summaryError)}
        </p>
      ) : (
        <DashboardSummaryCards
          loading={summaryLoading}
          totalServices={summaryData?.dashboardSummary.totalServices ?? null}
          healthyCount={summaryData?.dashboardSummary.healthyCount ?? null}
          unhealthyCount={summaryData?.dashboardSummary.unhealthyCount ?? null}
        />
      )}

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