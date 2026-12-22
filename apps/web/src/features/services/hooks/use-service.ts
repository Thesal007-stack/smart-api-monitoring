import { useQuery } from "@apollo/client/react";
import { ServiceDetailDocument, type ServiceDetailQuery, type ServiceDetailQueryVariables } from "@/gql/graphql";

export function useService(id: string) {
  return useQuery<ServiceDetailQuery, ServiceDetailQueryVariables>(ServiceDetailDocument, {
    variables: { id },
    skip: !id,
  });
}