import type { CreateServiceInput as CreateServiceDto } from "@acme/contracts";
import type { CreateServiceInput as GqlCreateServiceInput } from "@/gql/graphql";
import { contractTypeToGql } from "@/features/services/lib/gql-service-type";
import { headersToGqlJson } from "@/features/services/lib/to-gql-service-fields";

export function toGqlCreateServiceInput(dto: CreateServiceDto): GqlCreateServiceInput {
  const { headers, body, graphqlQuery, type, method, ...rest } = dto;
  return {
    ...rest,
    type: contractTypeToGql(type),
    method,
    body: body ?? undefined,
    graphqlQuery: graphqlQuery ?? undefined,
    headersJson: headersToGqlJson(headers),
  };
}