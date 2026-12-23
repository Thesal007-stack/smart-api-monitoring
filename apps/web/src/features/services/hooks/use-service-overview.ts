import { useQuery } from "@apollo/client/react";
import {
  ServiceOverviewDocument,
  type ServiceOverviewQuery,
  type ServiceOverviewQueryVariables,
} from "@/gql/graphql";

export function useServiceOverview(id: string) {
  return useQuery<ServiceOverviewQuery, ServiceOverviewQueryVariables>(ServiceOverviewDocument, {
    variables: { id },
    skip: !id,
  });
}