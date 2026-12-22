import { useQuery } from "@apollo/client/react";
import { ServicesListDocument, type ServicesListQuery } from "@/gql/graphql";

export function useServices() {
  return useQuery<ServicesListQuery>(ServicesListDocument, {
    fetchPolicy: "cache-and-network",
  });
}