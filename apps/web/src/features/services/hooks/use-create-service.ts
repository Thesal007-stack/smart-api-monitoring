import { useMutation } from "@apollo/client/react";
import {
  CreateServiceDocument,
  ServicesListDocument,
  type CreateServiceMutation,
  type CreateServiceMutationVariables,
} from "@/gql/graphql";

export function useCreateService() {
  return useMutation<CreateServiceMutation, CreateServiceMutationVariables>(CreateServiceDocument, {
    refetchQueries: [{ query: ServicesListDocument }],
  });
}