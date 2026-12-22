import type { CreateServiceInput as CreateServiceDto } from "@acme/contracts";
import type { UpdateServiceInput as GqlUpdateServiceInput } from "@/gql/graphql";
import { contractTypeToGql } from "@/features/services/lib/gql-service-type";
import { headersToGqlJson } from "@/features/services/lib/to-gql-service-fields";

/** Edit form submits a full service shape; map it to GraphQL update input. */
export function toGqlUpdateServiceInput(dto: CreateServiceDto): GqlUpdateServiceInput {
  const { headers, body, graphqlQuery, type, method, ...rest } = dto;
  return {
    ...rest,
    type: contractTypeToGql(type),
    method,
    body: body ?? undefined,
    graphqlQuery: graphqlQuery ?? undefined,
    headersJson:
      headers === null || !headers || Object.keys(headers).length === 0
        ? null
        : headersToGqlJson(headers),
  };
}