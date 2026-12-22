import { BaseApi } from "@/core/api/base-api";
import {
  CreateServiceDocument,
  DeleteServiceDocument,
  ServiceDetailDocument,
  ServicesListDocument,
  UpdateServiceDocument,
  type CreateServiceMutationVariables,
  type DeleteServiceMutationVariables,
  type ServiceDetailQueryVariables,
  type UpdateServiceMutationVariables,
} from "@/gql/graphql";

export class ServicesApi extends BaseApi {
  list() {
    return this.query(ServicesListDocument);
  }

  getById(variables: ServiceDetailQueryVariables) {
    return this.query(ServiceDetailDocument, variables);
  }

  create(variables: CreateServiceMutationVariables) {
    return this.mutate(CreateServiceDocument, variables);
  }

  update(variables: UpdateServiceMutationVariables) {
    return this.mutate(UpdateServiceDocument, variables);
  }

  remove(variables: DeleteServiceMutationVariables) {
    return this.mutate(DeleteServiceDocument, variables);
  }
}

export const servicesApi = new ServicesApi();