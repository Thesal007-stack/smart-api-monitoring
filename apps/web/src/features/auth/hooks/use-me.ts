import { useQuery } from "@apollo/client/react";
import { hasAccessToken } from "@/core/auth/auth-token";
import { MeDocument, type MeQuery } from "@/gql/graphql";

export function useMe(skip = false) {
  return useQuery<MeQuery>(MeDocument, {
    skip: skip || !hasAccessToken(),
  });
}