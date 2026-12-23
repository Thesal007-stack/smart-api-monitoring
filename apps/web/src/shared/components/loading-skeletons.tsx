import { Skeleton } from "@/components/ui/skeleton";

type MetricCardsSkeletonProps = {
  count?: number;
};

export function MetricCardsSkeleton({ count = 3 }: MetricCardsSkeletonProps) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-3"
      aria-busy="true"
      aria-label="Loading summary metrics"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="acme-card space-y-3 p-5"
        >
          <Skeleton className="h-4 w-24 bg-[var(--acme-bg-elevated)]" />
          <Skeleton className="h-9 w-16 bg-[var(--acme-bg-elevated)]" />
        </div>
      ))}
    </div>
  );
}

type ServicesTableSkeletonProps = {
  rows?: number;
};

type IncidentsTableSkeletonProps = {
  rows?: number;
};

export function IncidentsTableSkeleton({ rows = 5 }: IncidentsTableSkeletonProps) {
  return (
    <div
      className="acme-card acme-table-wrap"
      aria-busy="true"
      aria-label="Loading incidents table"
    >
      <table className="acme-table">
        <caption className="sr-only">Loading incidents</caption>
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
          {Array.from({ length: rows }).map((_, index) => (
            <tr key={index}>
              {Array.from({ length: 5 }).map((__, cellIndex) => (
                <td key={cellIndex}>
                  <Skeleton className="h-4 w-full max-w-[7rem] bg-[var(--acme-bg-elevated)]" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ServicesTableSkeleton({ rows = 5 }: ServicesTableSkeletonProps) {
  return (
    <div
      className="acme-card acme-table-wrap"
      aria-busy="true"
      aria-label="Loading services table"
    >
      <table className="acme-table">
        <caption className="sr-only">Loading services</caption>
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
          {Array.from({ length: rows }).map((_, index) => (
            <tr key={index}>
              <td>
                <Skeleton className="h-4 w-28 bg-[var(--acme-bg-elevated)]" />
              </td>
              <td>
                <Skeleton className="h-5 w-14 rounded-full bg-[var(--acme-bg-elevated)]" />
              </td>
              <td>
                <Skeleton className="h-4 w-40 max-w-full bg-[var(--acme-bg-elevated)]" />
              </td>
              <td>
                <Skeleton className="h-5 w-16 rounded-full bg-[var(--acme-bg-elevated)]" />
              </td>
              <td>
                <Skeleton className="h-4 w-12 bg-[var(--acme-bg-elevated)]" />
              </td>
              <td>
                <Skeleton className="h-4 w-24 bg-[var(--acme-bg-elevated)]" />
              </td>
              <td>
                <Skeleton className="h-4 w-20 bg-[var(--acme-bg-elevated)]" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type ChecksTableSkeletonProps = {
  rows?: number;
};

export function ChecksTableSkeleton({ rows = 6 }: ChecksTableSkeletonProps) {
  return (
    <div
      className="acme-card acme-table-wrap"
      aria-busy="true"
      aria-label="Loading check history"
    >
      <table className="acme-table">
        <caption className="sr-only">Loading checks</caption>
        <thead>
          <tr>
            <th scope="col">Status</th>
            <th scope="col">Latency</th>
            <th scope="col">HTTP</th>
            <th scope="col">Checked</th>
            <th scope="col">Detail</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, index) => (
            <tr key={index}>
              {Array.from({ length: 5 }).map((__, cellIndex) => (
                <td key={cellIndex}>
                  <Skeleton className="h-4 w-full max-w-[6rem] bg-[var(--acme-bg-elevated)]" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ChartAreaSkeleton() {
  return (
    <div className="acme-card p-4 pt-6" aria-busy="true" aria-label="Loading chart">
      <Skeleton className="h-[280px] w-full rounded-md bg-[var(--acme-bg-elevated)]" />
    </div>
  );
}

export function UptimeCardsSkeleton() {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2"
      aria-busy="true"
      aria-label="Loading uptime"
    >
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="acme-card space-y-3 p-4">
          <Skeleton className="h-3 w-20 bg-[var(--acme-bg-elevated)]" />
          <Skeleton className="h-9 w-24 bg-[var(--acme-bg-elevated)]" />
          <Skeleton className="h-3 w-40 bg-[var(--acme-bg-elevated)]" />
        </div>
      ))}
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="space-y-2" aria-hidden>
      <Skeleton className="h-8 w-48 bg-[var(--acme-bg-elevated)]" />
      <Skeleton className="h-4 w-72 max-w-full bg-[var(--acme-bg-elevated)]" />
    </div>
  );
}

export function DefinitionListCardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="acme-card space-y-3 p-4" aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className={
            index > 0
              ? "flex justify-between gap-4 border-t border-[var(--acme-surface-border)] pt-3"
              : "flex justify-between gap-4"
          }
        >
          <Skeleton className="h-4 w-20 bg-[var(--acme-bg-elevated)]" />
          <Skeleton className="h-4 w-28 bg-[var(--acme-bg-elevated)]" />
        </div>
      ))}
    </div>
  );
}

export function HealthStatusSkeleton() {
  return <DefinitionListCardSkeleton rows={2} />;
}

export function ServiceDetailSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading service detail">
      <PageHeaderSkeleton />
      <section className="acme-section space-y-3">
        <Skeleton className="h-3 w-28 bg-[var(--acme-bg-elevated)]" />
        <DefinitionListCardSkeleton rows={3} />
      </section>
      <section className="acme-section space-y-3">
        <Skeleton className="h-3 w-20 bg-[var(--acme-bg-elevated)]" />
        <UptimeCardsSkeleton />
      </section>
      <section className="acme-section space-y-3">
        <Skeleton className="h-3 w-28 bg-[var(--acme-bg-elevated)]" />
        <ChartAreaSkeleton />
      </section>
      <section className="acme-section space-y-3">
        <Skeleton className="h-3 w-28 bg-[var(--acme-bg-elevated)]" />
        <DefinitionListCardSkeleton rows={6} />
      </section>
      <section className="acme-section space-y-3">
        <Skeleton className="h-3 w-28 bg-[var(--acme-bg-elevated)]" />
        <ChecksTableSkeleton rows={4} />
      </section>
    </div>
  );
}