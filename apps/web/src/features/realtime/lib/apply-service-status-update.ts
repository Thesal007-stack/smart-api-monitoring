import type { ApolloClient } from "@apollo/client";
import {
  DashboardSummaryDocument,
  type DashboardSummaryQuery,
  MonitoringHistoryDocument,
  MonitoringLatencyChartDocument,
  ServiceOverviewDocument,
  type ServiceOverviewQuery,
  type ServiceStatusUpdatedSubscription,
  ServicesListDocument,
  type ServicesListQuery,
} from "@/gql/graphql";

type StatusUpdate = ServiceStatusUpdatedSubscription["serviceStatusUpdated"];

function recomputeDashboardSummary(client: ApolloClient, services: ServicesListQuery["services"]) {
  let healthyCount = 0;
  let unhealthyCount = 0;
  for (const service of services) {
    const latest = service.latestResult;
    if (!latest) {
      continue;
    }
    if (latest.success) {
      healthyCount += 1;
    } else {
      unhealthyCount += 1;
    }
  }

  client.cache.writeQuery<DashboardSummaryQuery>({
    query: DashboardSummaryDocument,
    data: {
      dashboardSummary: {
        __typename: "DashboardSummary",
        totalServices: services.length,
        healthyCount,
        unhealthyCount,
      },
    },
  });
}

export function applyServiceStatusUpdate(client: ApolloClient, update: StatusUpdate): void {
  const { serviceId, result } = update;

  const listInCache = client.readQuery<ServicesListQuery>({ query: ServicesListDocument });
  if (listInCache?.services) {
    const services = listInCache.services.map((service) =>
      service.id === serviceId
        ? {
            ...service,
            latestResult: {
              __typename: "MonitoringResult" as const,
              success: result.success,
              responseTimeMs: result.responseTimeMs,
              checkedAt: result.checkedAt,
            },
          }
        : service,
    );
    client.cache.writeQuery<ServicesListQuery>({
      query: ServicesListDocument,
      data: { services },
    });
    recomputeDashboardSummary(client, services);
  } else {
    void client.refetchQueries({ include: [DashboardSummaryDocument] });
  }

  client.cache.updateQuery<ServiceOverviewQuery>(
    { query: ServiceOverviewDocument, variables: { id: serviceId } },
    (existing) => {
      if (!existing?.service) {
        return existing;
      }
      return {
        service: {
          ...existing.service,
          latestResult: result,
        },
      };
    },
  );

  void client.refetchQueries({
    include: [MonitoringHistoryDocument, MonitoringLatencyChartDocument],
    onQueryUpdated(observableQuery) {
      const variables = observableQuery.options.variables as { serviceId?: string } | undefined;
      return variables?.serviceId === serviceId;
    },
  });
}