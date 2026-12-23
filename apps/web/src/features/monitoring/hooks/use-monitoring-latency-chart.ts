import { useQuery } from "@apollo/client/react";
import {
  MonitoringLatencyChartDocument,
  StatsPeriod,
  type MonitoringLatencyChartQuery,
  type MonitoringLatencyChartQueryVariables,
} from "@/gql/graphql";

export function useMonitoringLatencyChart(
  serviceId: string,
  period: StatsPeriod = StatsPeriod.Hours_24,
) {
  return useQuery<MonitoringLatencyChartQuery, MonitoringLatencyChartQueryVariables>(
    MonitoringLatencyChartDocument,
    {
      variables: { serviceId, period },
      skip: !serviceId,
    },
  );
}