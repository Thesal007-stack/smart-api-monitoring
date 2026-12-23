"use client";

import { useState } from "react";
import {
  MONITORING_HISTORY_PAGE_SIZE,
  useMonitoringHistory,
} from "@/features/monitoring/hooks/use-monitoring-history";
import { ServiceChecksTable } from "@/features/services/components/service-checks-table";
import { ChecksTableSkeleton } from "@/shared/components/loading-skeletons";
import { apolloErrorMessage } from "@/shared/lib/form-errors";

type ServiceChecksHistoryProps = {
  serviceId: string;
  serviceName: string;
};

export function ServiceChecksHistory({ serviceId, serviceName }: ServiceChecksHistoryProps) {
  const { data, loading, error, fetchMore } = useMonitoringHistory(serviceId);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const page = data?.monitoringResults;
  const checks = page?.items ?? [];
  const nextCursor = page?.nextCursor ?? null;

  async function handleLoadMore() {
    if (!nextCursor || loadingMore) {
      return;
    }
    setLoadMoreError(null);
    setLoadingMore(true);
    try {
      await fetchMore({
        variables: {
          serviceId,
          limit: MONITORING_HISTORY_PAGE_SIZE,
          cursor: nextCursor,
        },
        updateQuery(previous, { fetchMoreResult }) {
          if (!fetchMoreResult?.monitoringResults) {
            return previous;
          }
          return {
            monitoringResults: {
              ...fetchMoreResult.monitoringResults,
              items: [
                ...previous.monitoringResults.items,
                ...fetchMoreResult.monitoringResults.items,
              ],
            },
          };
        },
      });
    } catch (err) {
      setLoadMoreError(apolloErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  }

  if (loading && !data) {
    return <ChecksTableSkeleton />;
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
      <ServiceChecksTable
        checks={checks}
        caption={`Monitoring history for ${serviceName}`}
      />
      <div className="flex flex-col items-start gap-2">
        {nextCursor ? (
          <button
            type="button"
            className="acme-btn-ghost"
            disabled={loadingMore}
            onClick={() => void handleLoadMore()}
          >
            {loadingMore ? "Loading…" : `Load older checks (${MONITORING_HISTORY_PAGE_SIZE} more)`}
          </button>
        ) : checks.length > 0 ? (
          <p className="text-xs text-muted-foreground" role="status">
            End of history ({checks.length} check{checks.length === 1 ? "" : "s"} loaded).
          </p>
        ) : null}
        {loadMoreError ? (
          <p className="text-xs text-[var(--acme-danger)]" role="alert">
            {loadMoreError}
          </p>
        ) : null}
      </div>
    </div>
  );
}