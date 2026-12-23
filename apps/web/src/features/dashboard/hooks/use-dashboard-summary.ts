import { useQuery } from "@apollo/client/react";
import { hasAccessToken } from "@/core/auth/auth-token";
import { DashboardSummaryDocument, type DashboardSummaryQuery } from "@/gql/graphql";

export function useDashboardSummary() {
  return useQuery<DashboardSummaryQuery>(DashboardSummaryDocument, {
    fetchPolicy: "cache-and-network",
    skip: !hasAccessToken(),
  });
}