# Web frontend architecture

React + TypeScript + Apollo Client + GraphQL Code Generator, organized by **feature**.

## Layers

| Layer | Path | Role |
|-------|------|------|
| **Core** | `src/core/` | Singleton Apollo client, links, `BaseApi`, auth token storage |
| **Features** | `src/features/*/` | UI, hooks, feature `*.api.ts`, `graphql/*.graphql` |
| **Shared** | `src/shared/` | Cross-cutting utilities (form errors, etc.) |
| **Generated** | `src/gql/` | GraphQL Codegen output — do not edit by hand |

## GraphQL

- Operations live in `src/features/<name>/graphql/*.graphql`.
- Run `npm run codegen -w web` after API schema or operation changes (`prebuild` runs this automatically).
- Schema source: `apps/api/src/schema.gql` (regenerated when the Nest API boots).

## Patterns

- **Singleton** — `getApolloClient()` / `resetApolloClient()` in `core/api/apollo.client.ts`.
- **Links** — `auth-link.ts` (Bearer token), `error-link.ts` (central error logging/toasts).
- **BaseApi** — small helper for imperative calls; **Apollo owns cache and execution**.
- **Hooks** — `useLogin`, `useMe`, `useHealth` wrap `useMutation` / `useQuery` with generated documents.
- **DI** — pass a custom `ApolloClient` into `new AuthApi(client)` in tests.

## Subscriptions (Phase 7)

- `GraphQLWsLink` in `core/api/ws-link.ts` (split in `apollo.client.ts`); JWT via `connectionParams.authorization`.
- WS URL: `core/api/graphql-ws-uri.ts` (`NEXT_PUBLIC_API_URL` / same-origin `wss`).
- `useServiceStatusSubscription` / `useIncidentUpdatedSubscription` in `features/realtime/` — mounted from `DashboardShell`; cache updates + incident toasts via `ToastProvider`.