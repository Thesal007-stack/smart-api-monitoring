# System architecture

**Recommended backend stack:** NestJS · GraphQL · TypeORM · PostgreSQL

## High-level diagram

**Smart API (target runtime):** NGINX is the API gateway. The browser talks only to NGINX; it routes the dashboard to Next.js and GraphQL (and other `/api/*` routes) to NestJS.

```
                         Browser
                            │
                            ▼
┌──────────────────────────────────────────────────────────────────┐
│  NGINX — API gateway (TLS, routing)                               │
│  `/`              → apps/web (Next.js)                            │
│  `/api/*`         → apps/api (NestJS), incl. `/api/graphql`       │
└────────────┬───────────────────────────────┬─────────────────────┘
             │                               │
             ▼                               ▼
┌────────────────────────────┐   ┌──────────────────────────────────┐
│  apps/web (Next.js)         │   │  apps/api (NestJS)                │
│  Apollo Client → same-origin│   │  Presentation → Application →     │
│  `/api/graphql` on the host │   │  Domain ← Infrastructure          │
└────────────────────────────┘   └──────────────┬───────────────────┘
                                                │
                                                ▼
                                         PostgreSQL
```

**Local development:** Docker Compose runs Postgres only; `npm run dev` starts web + API without NGINX. Next.js **rewrites** `/api/*` to `API_URL` ([DEPLOYMENT.md](./DEPLOYMENT.md)) so Apollo can keep using relative `/api/graphql`. Production and prod-like stacks should use NGINX instead of Next rewrites for API routing.

## Backend layers

| Layer | Component | Responsibility |
|-------|-----------|----------------|
| **Presentation** | GraphQL resolver | Handle queries and mutations; map inputs/outputs; auth guards only |
| **Application** | Service | Business logic, orchestration, validation rules |
| **Domain** | Entity / interface | Data model, enums, domain types; optional repository interfaces |
| **Infrastructure** | TypeORM repository | Persistence: queries, saves, loads via PostgreSQL |
| **Shared** | `BaseService` | Reusable CRUD helpers used by feature services |

### Dependency rules

```
GraphQL Resolver  →  Service  →  Repository  →  PostgreSQL
                         ↑
                    Domain Entity
```

- Resolvers **do not** inject repositories or call TypeORM directly.
- Repositories **do not** contain business rules (no JWT, SSRF, or alert logic).
- Services **do not** know about GraphQL types; resolvers map DTOs / entities to GraphQL objects.
- Cross-cutting: auth guards and pipes on resolvers; scheduling calls **services**, not resolvers.

### Request flow (example: create monitored service)

1. `ServicesResolver` receives `createService` mutation (Presentation).
2. Resolver calls `ServicesService.create(userId, input)` (Application).
3. Service validates ownership rules, applies defaults, calls `ServicesRepository.save(entity)` (Infrastructure).
4. Repository persists a `Service` **entity** (Domain).
5. Service returns the entity; resolver maps it to the GraphQL `MonitoredService` type.

Global flow (monitoring): scheduler → `MonitoringService` → `ProbeService` + `MonitoringResultsRepository`.

## `apps/api` folder layout

```
apps/api/src/
├── main.ts
├── app.module.ts
│
├── shared/
│   └── base.service.ts          # Shared CRUD (findById, create, update, delete)
│
├── domain/
│   ├── entities/                # TypeORM @Entity classes
│   └── interfaces/              # Optional ports (e.g. IProbeClient) 
│
├── infrastructure/
│   ├── database/                # DatabaseModule, data-source.ts, migrations/
│   └── persistence/
│       └── repositories/        # @Injectable custom repositories per aggregate
│
├── modules/                     # Feature slices (application + presentation)
│   ├── health/
│   │   └── health.resolver.ts
│   ├── users/
│   │   ├── users.service.ts
│   │   ├── users.resolver.ts
│   │   └── auth/                # JWT strategy, guards (can move to modules/auth)
│   ├── services/
│   │   ├── services.service.ts
│   │   └── services.resolver.ts
│   └── monitoring/
│       ├── monitoring.service.ts
│       ├── probe.service.ts
│       └── monitoring.resolver.ts
│
└── alerts/                      # Phase 2
```

Migrations and `DataSource` stay under `infrastructure/database/` ([DATABASE.md](./DATABASE.md)).

### `BaseService` pattern

Generic application helper bound to one repository and entity type:

```typescript
// shared/base.service.ts — illustrative
export abstract class BaseService<T extends { id: string }> {
  constructor(protected readonly repository: Repository<T>) {}

  findById(id: string): Promise<T | null> {
    return this.repository.findOne({ where: { id } as FindOptionsWhere<T> });
  }

  create(data: DeepPartial<T>): Promise<T> {
    return this.repository.save(this.repository.create(data));
  }

  async update(id: string, data: DeepPartial<T>): Promise<T> {
    await this.repository.update(id, data as QueryDeepPartialEntity<T>);
    return (await this.findById(id))!;
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
```

Feature services extend `BaseService` and add domain methods (e.g. `UsersService.register()` with bcrypt).

### Repository pattern

Use `@Injectable()` classes that wrap TypeORM `Repository<Entity>` (or extend `Repository` via custom repository pattern). Register with:

```typescript
TypeOrmModule.forFeature([User, Service, MonitoringResult])
```

and inject `Repository<User>` or `UsersRepository` into services.

## Monorepo boundaries

| Path | Layer / role |
|------|----------------|
| `apps/api/src/modules/*/`.resolver.ts` | Presentation |
| `apps/api/src/modules/*/`.service.ts` | Application |
| `apps/api/src/domain/entities/` | Domain |
| `apps/api/src/infrastructure/persistence/repositories/` | Infrastructure |
| `apps/api/src/infrastructure/database/` | Infrastructure (TypeORM bootstrap, migrations) |
| `apps/api/src/shared/base.service.ts` | Shared |
| `apps/web/src` | Frontend dashboard |
| `packages/contracts` | Shared Zod schemas and API input types |

Build order: **`@acme/contracts` must compile before api/web import it.** Root `npm run dev` runs `predev` → `build:contracts` then concurrent watchers.

## Frontend structure (target)

```
apps/web/src/
├── app/              # Next.js App Router routes
├── components/       # UI (shadcn/ui)
├── graphql/          # Operations, fragments, generated types
├── hooks/
└── lib/              # Apollo client, utilities
```

## Infrastructure (runtime)

| Component | v1 | Later |
|-----------|----|-------|
| **NGINX** | API gateway: web + `/api/*` → NestJS | Same; optional WAF / rate limits at edge |
| PostgreSQL | Docker Compose | Managed RDS / Cloud SQL |
| Redis | — | BullMQ backend |
| Worker process | In-process Nest scheduler | Optional separate worker app |

### API gateway (NGINX)

| Route | Upstream | Notes |
|-------|----------|--------|
| `/` | Next.js (`apps/web`) | App Router, static assets |
| `/api/graphql` | NestJS (`apps/api`) | GraphQL over HTTP; global prefix `api` |
| `/api/*` | NestJS | Health and future REST hooks |

Configure `proxy_set_header Host`, `X-Forwarded-For`, and `X-Forwarded-Proto` so Nest sees the client IP and scheme (needed for login rate limiting and secure cookies). Example config: [DEPLOYMENT.md](./DEPLOYMENT.md).

## Security architecture

- JWT in `Authorization: Bearer` for GraphQL (guards on resolvers).
- **Login rate limiting:** at most **5 `login` attempts per minute** per client (Nest `@nestjs/throttler` on the `login` mutation); see [AUTHENTICATION.md](./AUTHENTICATION.md).
- Monitoring requests pass through an SSRF allowlist in `ProbeService` (application).
- Credentials encrypted at rest; redacted in application logs.

See [AUTHENTICATION.md](./AUTHENTICATION.md), [MONITORING.md](./MONITORING.md).