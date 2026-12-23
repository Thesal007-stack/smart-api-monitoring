"use client";

import { useApolloClient } from "@apollo/client/react";
import { useSubscription } from "@apollo/client/react";
import { hasAccessToken } from "@/core/auth/auth-token";
import { applyIncidentUpdate } from "@/features/realtime/lib/apply-incident-update";
import {
  IncidentStatus,
  IncidentUpdatedDocument,
  type IncidentUpdatedSubscription,
} from "@/gql/graphql";
import { useToast } from "@/shared/components/toast-provider";

/** Real-time incident open/resolve toasts + incidents list refresh (P7-T04). */
export function useIncidentUpdatedSubscription() {
  const client = useApolloClient();
  const { pushToast } = useToast();

  return useSubscription<IncidentUpdatedSubscription>(IncidentUpdatedDocument, {
    skip: !hasAccessToken(),
    onData({ data }) {
      const incident = data.data?.incidentUpdated;
      if (!incident) {
        return;
      }

      applyIncidentUpdate(client, incident);

      const opened = incident.status === IncidentStatus.Open;
      pushToast({
        variant: opened ? "danger" : "success",
        title: opened ? "Incident opened" : "Incident resolved",
        message: incident.serviceName,
        href: `/dashboard/services/${incident.serviceId}`,
      });
    },
  });
}