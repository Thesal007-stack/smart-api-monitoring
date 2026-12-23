"use client";

import { ApolloProvider } from "@apollo/client/react";
import type { ReactNode } from "react";
import { getApolloClient } from "@/core/api/apollo.client";
import { ToastProvider } from "@/shared/components/toast-provider";

export function AppApolloProvider({ children }: { children: ReactNode }) {
  return (
    <ApolloProvider client={getApolloClient()}>
      <ToastProvider>{children}</ToastProvider>
    </ApolloProvider>
  );
}