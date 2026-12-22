"use client";

import { useQuery } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ME_QUERY, type MeQuery } from "@/graphql/auth";
import { clearAccessToken } from "@/lib/auth-token";
import { apolloErrorMessage } from "@/lib/form-errors";

export function DashboardHome() {
  const router = useRouter();
  const { data, loading, error } = useQuery<MeQuery>(ME_QUERY);

  useEffect(() => {
    if (!error) {
      return;
    }
    const message = error.message.toLowerCase();
    if (message.includes("unauthorized") || message.includes("unauthenticated")) {
      clearAccessToken();
      router.replace("/login?redirect=%2Fdashboard");
    }
  }, [error, router]);

  if (loading) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400" role="status">
        Loading your account…
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-red-600 dark:text-red-400" role="alert">
        {apolloErrorMessage(error)}
      </p>
    );
  }

  const user = data?.me;
  if (!user) {
    return <p className="text-zinc-600 dark:text-zinc-400">No user data returned.</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-black dark:text-zinc-50">Dashboard</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Service monitoring views land here in Phase 5. You are signed in as{" "}
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{user.email}</span> (
        {user.role}).
      </p>
    </div>
  );
}