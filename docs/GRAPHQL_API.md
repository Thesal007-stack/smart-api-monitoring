# GraphQL API

Served from NestJS (`@nestjs/graphql` + Apollo) at **`/api/graphql`** (Nest global prefix `api`).

**Routing (Smart API):**

| Environment | How `/api/graphql` reaches NestJS |
|-------------|-----------------------------------|
| Production / prod-like | **NGINX** API gateway: public `/api/*` → `apps/api` ([ARCHITECTURE.md](./ARCHITECTURE.md), [DEPLOYMENT.md](./DEPLOYMENT.md)) |
| Local dev | Next.js **rewrites** `/api/*` to `API_URL` (`apps/web/next.config.ts`) |

The browser always uses a same-origin relative URL (`/api/graphql`) from Apollo Client.

Convention: **mutations** for writes, **queries** for reads, **subscriptions** in Phase 2.

## Subscriptions transport

| Environment | WebSocket URL |
|-------------|---------------|
| Direct to API (local / gateway) | Same host and path as HTTP, `ws` or `wss` scheme: `/api/graphql` |
| Next.js dev rewrites | Rewrites do not upgrade WebSockets; point the client at `API_URL` with `ws` (e.g. `ws://localhost:3001/api/graphql`) |

Protocol: **graphql-ws** (not legacy `subscriptions-transport-ws`). Pass the JWT in `connectionParams`:

```json
{ "authorization": "Bearer <access_token>" }
```

## Authentication

HTTP header:

```
Authorization: Bearer <access_token>
```

Unauthenticated: `register`, `login`. All other operations require a valid JWT unless noted.

## Types (conceptual)

```graphql
enum ServiceType { REST GRAPHQL }
enum UserRole { USER ADMIN }

type User {
  id: ID!
  email: String!
  role: UserRole!
}

type MonitoredService {
  id: ID!
  name: String!
  type: ServiceType!
  url: String!
  intervalSeconds: Int!
  timeoutMs: Int!
  isActive: Boolean!
  latestResult: MonitoringResult
  uptime24h: Float
}

type MonitoringResult {
  id: ID!
  checkedAt: DateTime!
  success: Boolean!
  statusCode: Int
  responseTimeMs: Int!
  errorMessage: String
}

type MonitoringResultsPage {
  items: [MonitoringResult!]!
  nextCursor: String
}

type DashboardSummary {
  totalServices: Int!
  healthyCount: Int!
  unhealthyCount: Int!
}

enum StatsPeriod { HOURS_24 DAYS_7 }

type LatencyStats {
  period: StatsPeriod!
  sampleCount: Int!
  averageMs: Float
  p95Ms: Int
  p99Ms: Int
}

enum IncidentStatus { OPEN RESOLVED }

type Incident {
  id: ID!
  serviceId: ID!
  serviceName: String!
  status: IncidentStatus!
  startedAt: DateTime!
  resolvedAt: DateTime
  lastErrorMessage: String
}

type AlertRule {
  id: ID!
  serviceId: ID!
  consecutiveFailuresThreshold: Int!
  consecutiveSuccessesToResolve: Int!
  latencyThresholdMs: Int
  isEnabled: Boolean!
}
```

## Queries

| Operation | Auth | Description |
|-----------|------|-------------|
| `me` | Yes | Current user |
| `services` | Yes | List caller’s services |
| `service(id)` | Yes | Single service + latest result |
| `monitoringResults(serviceId, limit, cursor)` | Yes | History |
| `dashboardSummary` | Yes | Aggregate counts |
| `latencyStats(serviceId, period)` | Yes | avg, p95, p99 |
| `incidents(status?, limit?)` | Yes | Outage history for your services |
| `incident(id)` | Yes | Single incident |
| `alertRule(serviceId)` | Yes | Per-service thresholds; `null` = defaults |

Example:

```graphql
query Dashboard {
  dashboardSummary {
    totalServices
    healthyCount
    unhealthyCount
  }
  services {
    id
    name
    latestResult {
      success
      responseTimeMs
      checkedAt
    }
  }
}
```

## Mutations

| Operation | Auth | Description |
|-----------|------|-------------|
| `register(email, password)` | No | Create user; returns tokens |
| `login(email, password)` | No | Returns access token |
| `createService(input)` | Yes | Register endpoint |
| `updateService(id, input)` | Yes | Update configuration |
| `deleteService(id)` | Yes | Remove service |
| `runCheckNow(serviceId)` | Yes | Run one probe immediately; returns `MonitoringResult` |
| `upsertAlertRule(serviceId, input)` | Yes | Create/update consecutive-failure thresholds |

`CreateServiceInput` aligns with `@acme/contracts` Zod schemas shared between API validation and client forms.

## Subscriptions (Phase 2)

| Subscription | Description |
|--------------|-------------|
| `serviceStatusUpdated(serviceId?)` | Emitted after each check |
| `incidentUpdated` | Incident opened or resolved |

## Errors

Use standard GraphQL errors with extensions:

```json
{
  "message": "Validation failed",
  "extensions": { "code": "BAD_USER_INPUT", "field": "url" }
}
```

## Code organization

- Schema: code-first (`apps/api/src/graphql`) or schema-first `.graphql` files
- Resolvers delegate to `ServicesService`, `MonitoringService`
- DTO validation: Zod / Standard Schema on REST-adjacent inputs; GraphQL args validated in resolvers or pipes

Official references: [NestJS GraphQL](https://docs.nestjs.com/graphql/quick-start), [Apollo Server](https://www.apollographql.com/docs/apollo-server/).