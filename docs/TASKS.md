# Development backlog

Actionable implementation tasks for the Smart API Monitoring Platform. Phases match [ROADMAP.md](./ROADMAP.md). Requirement IDs reference [SRS.md](./SRS.md).

**How to use**

- Work top-to-bottom within a phase unless dependencies say otherwise.
- Check boxes when merged to main.
- Task IDs: `P{phase}-T{number}` (e.g. `P1-T03`).

**First milestone:** register an API → 60s checks → dashboard shows status, latency, history ([ROADMAP.md](./ROADMAP.md)).

---

## Legend

| Field | Meaning |
|-------|---------|
| **Deps** | Task IDs that must be done first |
| **SRS** | Requirement IDs covered |
| **Est.** | Rough hours for one developer |

---

## Phase 0 — Done (foundation)

| ID | Task | Est. | Status |
|----|------|------|--------|
| P0-T01 | npm workspaces: `apps/api`, `apps/web`, `packages/contracts` | 2h | done |
| P0-T02 | Root scripts: `build:contracts`, `predev`, `dev` (concurrently) | 1h | done |
| P0-T03 | Product/docs: README, PRD, SRS, ARCHITECTURE, DATABASE, etc. | 4h | done |
| P0-T04 | `docker-compose.yml` PostgreSQL service | 1h | done |

---

## Phase 1 — Database, GraphQL skeleton, web client (~3 days)

### 1.1 Database and TypeORM

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P1-T01 | Add `.env.example` for `apps/api` (`DATABASE_URL`, `JWT_SECRET`, `PORT`) | — | NFR-4 | 0.5h ✅ |
| P1-T02 | Install `@nestjs/typeorm`, `typeorm`, `pg` in `apps/api` | P1-T01 | — | 1h ✅ |
| P1-T03 | Layer scaffold: `domain/`, `infrastructure/`, `shared/`, `modules/` per [ARCHITECTURE.md](./ARCHITECTURE.md) | P1-T02 | — | 1h ✅ |
| P1-T04 | `DatabaseModule` + `shared/base.service.ts` (generic CRUD over `Repository<T>`) | P1-T03 | — | 2h ✅ |
| P1-T05 | Entity `User` in `domain/entities/` | P1-T04 | — | 1h ✅ |
| P1-T06 | Entity `Service` (REST/GRAPHQL fields per [DATABASE.md](./DATABASE.md)) | P1-T05 | SVC-4, SVC-5 | 2h ✅ |
| P1-T07 | Entity `MonitoringResult` + index on `(service_id, checked_at)` | P1-T06 | MON-5 | 1h ✅ |
| P1-T08 | `infrastructure/database/data-source.ts` + scripts `migration:create`, `migration:run` | P1-T07 | — | 2h ✅ |
| P1-T09 | Initial migration via **QueryRunner API** (`createTable`, FKs, index)—no raw SQL | P1-T08 | — | 2h ✅ |

### 1.2 NestJS GraphQL

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P1-T10 | Install `@nestjs/graphql`, `@nestjs/apollo`, `@apollo/server`, `graphql` | — | — | 1h ✅ |
| P1-T11 | Configure GraphQL module (code-first); playground in dev | P1-T10 | — | 2h ✅ |
| P1-T12 | `HealthResolver` only—no DB; `{ status, timestamp }` | P1-T11 | — | 0.5h ✅ |
| P1-T13 | Expose GraphQL at `/api/graphql` (align with global prefix `api`) | P1-T12 | — | 1h ✅ |
| P1-T14 | Verify GraphQL from browser/Playground via `npm run dev:api` | P1-T13 | — | 0.5h ✅ |

### 1.3 Web Apollo Client

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P1-T15 | Install `@apollo/client` + `graphql` in `apps/web` | — | — | 0.5h ✅ |
| P1-T16 | `ApolloProvider` in root layout; HTTP link to `/api/graphql` | P1-T14 | — | 2h ✅ |
| P1-T17 | Home page: run `health` query and display result | P1-T16 | — | 1h ✅ |
| P1-T18 | Add Next rewrite or confirm proxy for GraphQL path | P1-T16 | — | 1h ✅ |

**Phase 1 exit criteria:** Postgres running, TypeORM migrations applied, health query works end-to-end from web.

---

## Phase 2 — Authentication (~4 days)

### 2.1 Backend auth

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P2-T01 | Zod: `registerInputSchema`, `loginInputSchema` in `@acme/contracts` | P1-T09 | AUTH-1 | 1h ✅ |
| P2-T02 | `UsersRepository` + `UsersService` extends `BaseService`; `UsersResolver` → service only | P1-T09 | AUTH-1 | 3h ✅ |
| P2-T03 | bcrypt hash on register; never expose `password_hash` | P2-T02 | AUTH-1 | 1h ✅ |
| P2-T04 | Install `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt` | — | AUTH-2 | 1h ✅ |
| P2-T05 | `AuthModule`: sign JWT on register/login | P2-T04, P2-T03 | AUTH-2 | 2h ✅ |
| P2-T06 | `JwtStrategy` + `GqlAuthGuard` for GraphQL context | P2-T05 | AUTH-4 | 3h ✅ |
| P2-T07 | Mutations `register`, `login`; query `me` | P2-T06 | AUTH-1, AUTH-2 | 2h ✅ |
| P2-T08 | `UserRole` enum; seed or assign `USER` default | P2-T07 | AUTH-5 | 1h ✅ |

### 2.2 Frontend auth

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P2-T09 | Auth token storage (cookie or localStorage) + Apollo auth link | P2-T07, P1-T16 | AUTH-2 | 2h ✅ |
| P2-T10 | `/login` and `/register` pages with forms | P2-T09 | AUTH-1, AUTH-2 | 3h ✅ |
| P2-T11 | Logout control clears token; redirect to login | P2-T09 | AUTH-3 | 1h ✅ |
| P2-T12 | Route guard: dashboard routes require token | P2-T10 | AUTH-4 | 2h ✅ |

**Phase 2 exit criteria:** Unauthenticated users cannot call `me`; register/login flow works in UI.

---

## Phase 3 — API registration (~4 days)

### 3.1 Contracts and API

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P3-T01 | `createServiceSchema`, `updateServiceSchema` in contracts | P2-T01 | SVC-1, SVC-2 | 2h ✅ |
| P3-T02 | `ServicesRepository` + `ServicesService` (ownership rules); no GraphQL in service | P1-T09, P2-T06 | SVC-1–3 | 3h ✅ |
| P3-T03 | `ServicesResolver`: mutations `createService`, `updateService`, `deleteService` | P3-T02 | SVC-1–3 | 3h ✅ |
| P3-T04 | GraphQL `services` list and `service(id)` | P3-T03 | SVC-1 | 2h ✅ |
| P3-T05 | Validation: URL format, interval ≥ 10s, timeout bounds | P3-T01 | SVC-4, SVC-5 | 1.5h ✅ |

### 3.2 UI

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P3-T06 | Services list page (name, type, URL, active) | P3-T04, P2-T12 | SVC-1 | 3h ✅ |
| P3-T07 | Create service form (REST vs GraphQL fields) | P3-T06 | SVC-1, SVC-2 | 4h ✅ |
| P3-T08 | Edit and delete actions with confirm | P3-T06 | SVC-2, SVC-3 | 2h ✅ |

**Phase 3 exit criteria:** Authenticated user can CRUD own services; data persists in Postgres.

---

## Phase 4 — Monitoring engine (~5 days)

### 4.1 Core engine

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P4-T01 | Install `@nestjs/schedule`, `axios` | — | MON-1 | 0.5h ✅ |
| P4-T02 | `MonitoringModule` structure (`monitoring/`) | P3-T02 | — | 1h ✅ |
| P4-T03 | `SsrfGuard` utility: block private IPs, non-http(s) | — | NFR-1 | 3h ✅ |
| P4-T04 | `RestProbeService`: method, headers, timeout, timing | P4-T01, P4-T03 | MON-2, MON-4 | 3h ✅ |
| P4-T05 | `GraphqlProbeService`: POST query, detect `errors[]` | P4-T04 | MON-3 | 2h ✅ |
| P4-T06 | `ProbeService` facade by `Service.type` | P4-T05 | MON-2, MON-3 | 1h ✅ |
| P4-T07 | `MonitoringResultsRepository` + `MonitoringService.runCheck` (application layer) | P4-T06, P1-T09 | MON-5 | 2h ✅ |
| P4-T08 | Scheduler: tick every N seconds; run due services | P4-T07 | MON-1 | 4h |
| P4-T09 | Optional mutation `runCheckNow(serviceId)` | P4-T07 | — | 1h ✅ |

### 4.2 GraphQL read API for results

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P4-T10 | Resolve `latestResult` on `MonitoredService` | P4-T07 | DASH-2 | 2h ✅ |
| P4-T11 | Query `monitoringResults(serviceId, limit, cursor)` | P4-T07 | DASH-5 | 2h ✅ |
| P4-T12 | `uptime` / `latencyStats` helpers (24h window, p95/p99) | P4-T11 | MON-6, NFR-3 | 3h ✅ |

### 4.3 Security and ops

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P4-T13 | Encrypt sensitive header values at rest (env `CREDENTIALS_KEY`) | P3-T02 | NFR-2 | 3h ✅ |
| P4-T14 | Redact secrets in logs and `error_message` | P4-T07 | NFR-2 | 1h ✅ |

**Phase 4 exit criteria:** Active services checked on interval; results queryable via GraphQL.

---

## Phase 5 — Dashboard and charts (~5 days)

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P5-T01 | Install `recharts` in `apps/web` | — | DASH-3 | 0.5h ✅ |
| P5-T02 | Optional: init shadcn/ui for layout primitives | — | — | 2h ✅ |
| P5-T03 | `dashboardSummary` query + summary cards | P4-T10 | DASH-1 | 2h ✅ |
| P5-T04 | Services table: status badge, last latency, last check time | P4-T10 | DASH-2 | 3h ✅ |
| P5-T05 | Service detail page: metadata + latest checks | P4-T11 | DASH-2, DASH-5 | 3h ✅ |
| P5-T06 | History table with pagination | P4-T11 | DASH-5 | 2h ✅ |
| P5-T07 | Line chart: response time over time | P5-T01, P4-T11 | DASH-3 | 3h ✅ |
| P5-T08 | Uptime % display for 24h / 7d | P4-T12 | DASH-4 | 2h ✅ |
| P5-T09 | Empty states and loading skeletons | P5-T04 | — | 2h ✅ |

**Phase 5 exit criteria:** **First milestone complete** for at least REST monitoring.

---

## Phase 6 — Alerts (~4 days)

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P6-T01 | Entities + QueryRunner migration (`createTable` / `addColumn`) for alert/incident/notification tables | P4-T07 | ALERT-1 | 3h ✅ |
| P6-T02 | `AlertsModule`: evaluate consecutive failures after each check | P6-T01 | ALERT-1 | 4h ✅ |
| P6-T03 | Open/resolve `Incident` records | P6-T02 | ALERT-3 | 2h ✅ |
| P6-T04 | Telegram notifier service + env bot token | P6-T03 | ALERT-2 | 4h ✅ |
| P6-T05 | GraphQL: list incidents, configure alert rule per service | P6-T03 | ALERT-1 | 3h ✅ |
| P6-T06 | UI: incidents list + link to service | P6-T05 | ALERT-3 | 3h ✅ |

**Optional (same phase):** Redis + BullMQ for async notification retries ([ALERT_SYSTEM.md](./ALERT_SYSTEM.md)).

---

## Phase 7 — Real-time (~3 days)

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P7-T01 | Enable GraphQL subscriptions (WebSocket or graphql-ws) | P4-T07 | RT-1 | 4h ✅ |
| P7-T02 | Publish `serviceStatusUpdated` after each check | P7-T01 | RT-1 | 2h ✅ |
| P7-T03 | Apollo subscription on dashboard / service detail | P7-T02 | RT-1 | 3h ✅ |
| P7-T04 | `incidentUpdated` subscription + toast UI | P6-T03, P7-T01 | RT-2 | 3h ✅ |

---

## Phase 8 — Testing, security hardening, deployment (~5 days)

| ID | Task | Deps | SRS | Est. |
|----|------|------|-----|------|
| P8-T01 | Unit tests: SSRF helper, uptime/latency math | P4-T03, P4-T12 | NFR-5 | 3h |
| P8-T02 | Unit tests: REST/GraphQL probe with mocked Axios | P4-T06 | NFR-5 | 3h |
| P8-T03 | Integration: auth mutations + guarded query | P2-T07 | NFR-5 | 3h |
| P8-T04 | E2E: create service → run check → result in DB | P4-T09 | NFR-5 | 4h |
| P8-T05 | Dockerfile for `apps/api` (multi-stage) | — | — | 3h |
| P8-T06 | Dockerfile for `apps/web` (standalone Next output) | — | — | 3h |
| P8-T07 | Extend `docker-compose` for api + web + **NGINX** gateway (prod-like local) | P8-T05, P8-T06 | NFR-6 | 3h |
| P8-T08 | GitHub Actions: install, build contracts, build, test | P8-T03 | — | 3h ✅ |
| P8-T09 | Login rate limit: **5 attempts/minute** (`@nestjs/throttler` on `login`) | P2-T07 | NFR-7 | 2h |
| P8-T10 | Security pass: CORS, helmet, review SSRF and secrets | P4-T13 | NFR-1, NFR-2 | 3h |

---

## Backlog — later / optional

| ID | Task | Phase | Notes |
|----|------|-------|-------|
| BL-T01 | Workspaces + `workspace_members` schema | Post-M1 | [DATABASE.md](./DATABASE.md) |
| BL-T02 | ADMIN role: view all services | Post-M1 | AUTH-5 |
| BL-T03 | BullMQ worker split from API process | 6–7 | Scale |
| BL-T04 | OpenTelemetry traces | 8+ | NFR observability |
| BL-T05 | Zustand for client UI state | Optional | When prop drilling hurts |
| BL-T06 | Refresh tokens + httpOnly cookies | Hardening | Production auth |
| BL-T07 | GraphQL codegen (`graphql-codegen`) for web | DX | After schema stabilizes |

---

## Suggested sprint slices (1 week each)

| Sprint | Tasks | Goal |
|--------|-------|------|
| 1 | P1-T01 → P1-T18 | DB + health E2E |
| 2 | P2-T01 → P2-T12 | Auth complete |
| 3 | P3-T01 → P3-T08 | Service CRUD + UI |
| 4 | P4-T01 → P4-T12 | Monitoring + stats API |
| 5 | P5-T01 → P5-T09 | **First milestone** |
| 6 | P6-* | Alerts |
| 7 | P7-* + P8-T01–T04 | Real-time + tests |
| 8 | P8-T05–T10 | Ship-ready deploy |

---

## Related documents

| Doc | Use when |
|-----|----------|
| [DATABASE.md](./DATABASE.md) | TypeORM entities and migrations |
| [GRAPHQL_API.md](./GRAPHQL_API.md) | Operation names and types |
| [MONITORING.md](./MONITORING.md) | Probe and scheduler behavior |
| [AUTHENTICATION.md](./AUTHENTICATION.md) | JWT and guards |
| [TESTING.md](./TESTING.md) | Test conventions |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Env and Docker |