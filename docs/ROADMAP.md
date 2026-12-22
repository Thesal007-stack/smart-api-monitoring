# Development roadmap

Estimated **33 working days** for one developer (from original plan). Adjust dates as the team executes.

## Phase 1 — Project setup, NestJS, GraphQL, PostgreSQL (~3 days)

**Status:** Monorepo and docs in place; implementation in progress.

- [x] npm workspaces (`apps/api`, `apps/web`, `packages/contracts`)
- [x] Root `npm run dev` with contracts build + concurrently
- [x] Documentation under `docs/`
- [ ] Docker Compose PostgreSQL + TypeORM entities + initial migration (`users`, `services`, `monitoring_results`)
- [ ] NestJS GraphQL module + health query
- [ ] Apollo Client in `apps/web`

## Phase 2 — Authentication (~4 days)

- [ ] JWT + Passport, register/login mutations
- [ ] Guards on GraphQL resolvers
- [ ] Basic login UI

## Phase 3 — API registration (~4 days)

- [ ] `createService` / `updateService` / `deleteService`
- [ ] Shared Zod inputs in `@acme/contracts`
- [ ] Service list UI

## Phase 4 — Monitoring engine (~5 days)

- [ ] `@nestjs/schedule` + per-service intervals
- [ ] Axios REST and GraphQL probes
- [ ] SSRF guard, result persistence
- [ ] Manual “run check now” mutation (optional, useful for dev)

## Phase 5 — Dashboard and charts (~5 days)

- [ ] Summary cards (total / healthy / unhealthy)
- [ ] Service detail + history table
- [ ] Recharts latency and uptime views

## Phase 6 — Alerts (~4 days)

- [ ] `alert_rules`, `incidents`, Telegram notifier
- [ ] Consecutive-failure logic

## Phase 7 — Real-time (~3 days)

- [ ] GraphQL subscriptions
- [ ] Live status on dashboard

## Phase 8 — Testing, security, deployment (~5 days)

- [ ] Vitest coverage for monitoring and auth
- [ ] Production Dockerfiles
- [ ] GitHub Actions CI

## Deferred (do not install until phase)

| Technology | Phase |
|------------|-------|
| BullMQ + Redis | 6–7 |
| OpenTelemetry | 8+ |
| Zustand | Optional when client state grows |
| shadcn/ui | Phase 5 UI polish |

## First milestone (definition of done)

> A developer can register an API, the backend checks it every **60 seconds**, and the React dashboard displays **status**, **response time**, and **monitoring history**.

Delivered when Phases 1–4 and the core of Phase 5 are complete for a single REST endpoint (GraphQL monitored endpoint follows same phase 4 work).

## v1 core technologies (10)

React · TypeScript · NestJS · GraphQL · Apollo Client · PostgreSQL · TypeORM · Axios · Recharts · Docker Compose

Build the monitoring engine as a NestJS module first; split workers when traffic demands it.