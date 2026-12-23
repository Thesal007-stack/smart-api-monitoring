"use client";

import { useApolloClient } from "@apollo/client/react";
import { useSubscription } from "@apollo/client/react";
import { useMemo } from "react";
import { hasAccessToken } from "@/core/auth/auth-token";
import {
  ServiceStatusUpdatedDocument,
  type ServiceStatusUpdatedSubscription,
  type ServiceStatusUpdatedSubscriptionVariables,
} from "@/gql/graphql";
import { applyServiceStatusUpdate } from "@/features/realtime/lib/apply-service-status-update";

type Options = {
  /** When set, server filters events to one service (detail pages). */
  serviceId?: string | null;
};

/** Keeps dashboard lists, summary, and service detail in sync with probe results (P7-T03). */
export function useServiceStatusSubscription(options: Options = {}) {
  const client = useApolloClient();
  const { serviceId } = options;

  const variables = useMemo((): ServiceStatusUpdatedSubscriptionVariables | undefined => {
    if (serviceId) {
      return { serviceId };
    }
    return {};
  }, [serviceId]);

  const subscription = useSubscription<
    ServiceStatusUpdatedSubscription,
    ServiceStatusUpdatedSubscriptionVariables
  >(ServiceStatusUpdatedDocument, {
    skip: !hasAccessToken(),
    variables,
    onData({ data }) {
      const update = data.data?.serviceStatusUpdated;
      if (update) {
        applyServiceStatusUpdate(client, update);
      }
    },
  });

  return subscription;
}