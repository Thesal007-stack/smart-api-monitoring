"use client";

import { useQuery } from "@apollo/client/react";
import { HEALTH_QUERY, type HealthQuery } from "@/graphql/health";

export function HealthStatus() {
  const { data, loading, error } = useQuery<HealthQuery>(HEALTH_QUERY);

  if (loading) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400" role="status">
        Checking API health…
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-red-600 dark:text-red-400" role="alert">
        GraphQL error: {error.message}
      </p>
    );
  }

  const health = data?.health;
  if (!health) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">No health data returned.</p>
    );
  }

  return (
    <dl className="grid gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex justify-between gap-4">
        <dt className="text-zinc-500">status</dt>
        <dd className="font-semibold text-emerald-600 dark:text-emerald-400">
          {health.status}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-zinc-500">timestamp</dt>
        <dd className="text-zinc-900 dark:text-zinc-100">{health.timestamp}</dd>
      </div>
    </dl>
  );
}