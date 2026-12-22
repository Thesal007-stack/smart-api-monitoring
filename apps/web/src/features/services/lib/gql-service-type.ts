import { ServiceType as ContractServiceType } from "@acme/contracts";
import { ServiceType as GqlServiceType } from "@/gql/graphql";

export function contractTypeToGql(type: ContractServiceType): GqlServiceType {
  return type === ContractServiceType.REST ? GqlServiceType.Rest : GqlServiceType.Graphql;
}

export function gqlTypeToContract(type: GqlServiceType): ContractServiceType {
  return type === GqlServiceType.Graphql ? ContractServiceType.GRAPHQL : ContractServiceType.REST;
}