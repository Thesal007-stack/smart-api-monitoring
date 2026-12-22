import { useQuery } from "@apollo/client/react";
import { HealthDocument, type HealthQuery } from "@/gql/graphql";

export function useHealth() {
  return useQuery<HealthQuery>(HealthDocument);
}