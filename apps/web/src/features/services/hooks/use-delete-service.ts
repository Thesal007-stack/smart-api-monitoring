import { useMutation } from "@apollo/client/react";
import {
  DeleteServiceDocument,
  ServicesListDocument,
  type DeleteServiceMutation,
  type DeleteServiceMutationVariables,
} from "@/gql/graphql";

export function useDeleteService() {
  return useMutation<DeleteServiceMutation, DeleteServiceMutationVariables>(DeleteServiceDocument, {
    refetchQueries: [{ query: ServicesListDocument }],
  });
}