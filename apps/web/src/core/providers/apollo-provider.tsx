"use client";

import { ApolloProvider } from "@apollo/client/react";
import type { ReactNode } from "react";
import { getApolloClient } from "@/core/api/apollo.client";

export function AppApolloProvider({ children }: { children: ReactNode }) {
  return <ApolloProvider client={getApolloClient()}>{children}</ApolloProvider>;
}