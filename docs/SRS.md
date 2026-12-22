# Software Requirements Specification (SRS)

## Functional requirements

### Module 1: Authentication

| ID | Requirement |
|----|-------------|
| AUTH-1 | Users can register with email and password |
| AUTH-2 | Users can log in and receive a JWT |
| AUTH-3 | Users can log out (client discards token; optional server denylist later) |
| AUTH-4 | Protected GraphQL operations require a valid JWT |
| AUTH-5 | Role-based access: at minimum `USER` and `ADMIN` (expand with workspaces) |

### Module 2: API management

| ID | Requirement |
|----|-------------|
| SVC-1 | Register a monitored endpoint (REST URL or GraphQL endpoint + optional operation) |
| SVC-2 | Update name, URL, method, headers, interval, timeout, check type |
| SVC-3 | Delete a monitored service |
| SVC-4 | Default check interval: 60 seconds; configurable per service |
| SVC-5 | Default request timeout: e.g. 10s; configurable per service |

### Module 3: Monitoring engine

| ID | Requirement |
|----|-------------|
| MON-1 | Scheduler runs health checks at each service’s interval |
| MON-2 | REST: HTTP request; record status code, response time, success/failure |
| MON-3 | GraphQL: HTTP POST with configured query/mutation; treat HTTP errors and `errors` in body as failure |
| MON-4 | Detect timeouts and record as failed checks |
| MON-5 | Persist each result in `monitoring_results` |
| MON-6 | Compute availability over a window from stored results |

### Module 4: Dashboard

| ID | Requirement |
|----|-------------|
| DASH-1 | Show total monitored APIs and healthy / unhealthy counts |
| DASH-2 | Per-service: latest status, last response time |
| DASH-3 | Response-time charts (Recharts) |
| DASH-4 | Uptime percentage for a selected period |
| DASH-5 | Paginated monitoring history |

### Module 5: Alert system (Phase 2+)

| ID | Requirement |
|----|-------------|
| ALERT-1 | Alert rules: consecutive failures before incident |
| ALERT-2 | Telegram notifications on incident open and resolve |
| ALERT-3 | Track active incidents and recovery |

### Module 6: Real-time (Phase 2+)

| ID | Requirement |
|----|-------------|
| RT-1 | GraphQL subscriptions for service status |
| RT-2 | Live incident notifications in the UI |

## Non-functional requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | SSRF protection: block private/internal targets unless explicitly allowed |
| NFR-2 | Encrypt stored credentials; never log secrets |
| NFR-3 | API p95/p99 computed from historical `monitoring_results` |
| NFR-4 | Docker Compose for local PostgreSQL |
| NFR-5 | Automated tests for critical paths (see [TESTING.md](./TESTING.md)) |
| NFR-6 | **API gateway:** NGINX routes browser traffic — Next.js for `/`, NestJS for `/api/*` (including GraphQL) |
| NFR-7 | **Login rate limit:** at most **5** `login` attempts per minute per client IP |

## Technology stack

| Priority | Category | Technology |
|----------|----------|------------|
| Required | Frontend | React, TypeScript, Next.js (`apps/web`), Tailwind CSS |
| Required | GraphQL client | Apollo Client |
| Recommended | UI | shadcn/ui, Recharts |
| Optional | State | Zustand |
| Required | Backend | NestJS (`apps/api`), GraphQL, Apollo Server, layered resolvers → services → repositories |
| Required | Database | PostgreSQL, TypeORM (`@nestjs/typeorm`) |
| Required | HTTP checks | Axios |
| Required | Scheduling | `@nestjs/schedule` |
| Required | Auth | JWT + Passport |
| Phase 2 | Queue / cache | BullMQ, Redis |
| Phase 2 | Notifications | Telegram Bot API |
| Phase 2 | Real-time | GraphQL subscriptions |
| Phase 3 | Observability | OpenTelemetry |
| Required | Containers | Docker, Docker Compose |
| Recommended | CI/CD | GitHub Actions |

Shared types and validation: `packages/contracts` (Zod + inferred types).