import { useQuery } from "@apollo/client/react";
import { MeDocument, type MeQuery } from "@/gql/graphql";

export function useMe(skip = false) {
  return useQuery<MeQuery>(MeDocument, { skip });
}