import { BaseApi } from "@/core/api/base-api";
import {
  LoginDocument,
  type LoginMutationVariables,
  MeDocument,
  RegisterDocument,
  type RegisterMutationVariables,
} from "@/gql/graphql";

/** Imperative auth API access (tests inject a mock `ApolloClient` via constructor). */
export class AuthApi extends BaseApi {
  login(variables: LoginMutationVariables) {
    return this.mutate(LoginDocument, variables);
  }

  register(variables: RegisterMutationVariables) {
    return this.mutate(RegisterDocument, variables);
  }

  me() {
    return this.query(MeDocument);
  }
}

export const authApi = new AuthApi();