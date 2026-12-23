import type { ApolloClient } from "@apollo/client";
import { IncidentsListDocument, type IncidentUpdatedSubscription } from "@/gql/graphql";

type IncidentPayload = IncidentUpdatedSubscription["incidentUpdated"];

export function applyIncidentUpdate(client: ApolloClient, incident: IncidentPayload): void {
  void client.refetchQueries({ include: [IncidentsListDocument] });
}