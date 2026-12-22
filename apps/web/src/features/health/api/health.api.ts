import { BaseApi } from "@/core/api/base-api";
import { HealthDocument } from "@/gql/graphql";

export class HealthApi extends BaseApi {
  getHealth() {
    return this.query(HealthDocument);
  }
}

export const healthApi = new HealthApi();