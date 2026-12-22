import { useMutation } from "@apollo/client/react";
import {
  ServiceDetailDocument,
  ServicesListDocument,
  UpdateServiceDocument,
  type UpdateServiceMutation,
  type UpdateServiceMutationVariables,
} from "@/gql/graphql";

export function useUpdateService(serviceId: string) {
  return useMutation<UpdateServiceMutation, UpdateServiceMutationVariables>(UpdateServiceDocument, {
    refetchQueries: [{ query: ServicesListDocument }, { query: ServiceDetailDocument, variables: { id: serviceId } }],
  });
}