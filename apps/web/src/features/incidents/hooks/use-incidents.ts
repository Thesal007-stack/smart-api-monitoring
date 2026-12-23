import { useQuery } from "@apollo/client/react";
import { hasAccessToken } from "@/core/auth/auth-token";
import {
  IncidentsListDocument,
  type IncidentStatus,
  type IncidentsListQuery,
  type IncidentsListQueryVariables,
} from "@/gql/graphql";

export function useIncidents(variables?: IncidentsListQueryVariables) {
  return useQuery<IncidentsListQuery, IncidentsListQueryVariables>(IncidentsListDocument, {
    variables: { limit: 50, ...variables },
    fetchPolicy: "cache-and-network",
    skip: !hasAccessToken(),
  });
}

export type { IncidentStatus };