import { useQuery } from "@apollo/client/react";
import {
  MonitoringHistoryDocument,
  type MonitoringHistoryQuery,
  type MonitoringHistoryQueryVariables,
} from "@/gql/graphql";

export const MONITORING_HISTORY_PAGE_SIZE = 20;

export function useMonitoringHistory(serviceId: string) {
  return useQuery<MonitoringHistoryQuery, MonitoringHistoryQueryVariables>(
    MonitoringHistoryDocument,
    {
      variables: {
        serviceId,
        limit: MONITORING_HISTORY_PAGE_SIZE,
        cursor: null,
      },
      skip: !serviceId,
    },
  );
}