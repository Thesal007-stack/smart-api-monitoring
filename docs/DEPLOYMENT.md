# Deployment

## Local development (Docker Compose)

PostgreSQL only for Phase 1. Redis and workers added in Phase 2.

```bash
docker compose up -d postgres
```

### Neon Postgres (recommended cloud dev DB)

From the repo root (linked project in `.neon`):

```bash
npx neon@latest deploy    # refresh branch policy + pull env into .env.local
cd apps/api && npm run migration:run
```

Connection strings live in **`.env.local`** at the repo root (`DATABASE_URL` pooled for the API, `DATABASE_URL_UNPOOLED` for migrations). Keep **`apps/api/.env`** for `JWT_SECRET` and `PORT` only.

Optional: inject fresh Neon env when starting dev: `npx neon-env run -- npm run dev:api` (from repo root).

### Environment variables

**`apps/api/.env`** (and repo **`.env.local`** when using Neon)

| Variable | Example | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | `postgresql://monitor:monitor@localhost:5432/smart_api_monitor` or Neon URI in `.env.local` | TypeORM / `pg` (runtime) |
| `JWT_SECRET` | long random string | Sign JWTs |
| `PORT` | `3001` | HTTP listen |
| `OBSERVE_APP_KEY` | (optional) | NestJS Observe telemetry |

**`apps/web/.env`**

| Variable | Example | Purpose |
|----------|---------|---------|
| `API_URL` | `http://localhost:3001` | Rewrite target for `/api/*` (includes **`/api/graphql`**) |

The web app never hard-codes the API host in client code: Apollo uses relative **`/api/graphql`**, and `apps/web/next.config.ts` proxies all `/api/:path*` to `${API_URL}/api/:path*`.

Run TypeORM migrations (QueryRunner API classes in `src/infrastructure/database/migrations/`) after Postgres is up:

```bash
npm run build:contracts
cd apps/api && npm run migration:run
```

Start stack:

```bash
npm run dev
```

- Web: default Next.js port (3000)
- API: `http://localhost:3001/api`

## Production (outline)

1. Build images for `api` and `web` (multi-stage Dockerfiles per app).
2. Managed PostgreSQL; `DATABASE_URL` from secrets manager.
3. Set `JWT_SECRET`, encryption key for credentials, `API_URL` / public GraphQL URL for the client.
4. TLS termination at reverse proxy (nginx, Caddy, cloud LB).

## GitHub Actions (recommended)

- On PR: `npm ci`, `npm run build:contracts`, `npm run build`, `npm test` (api), lint web
- On main: build and push container images; deploy to target environment

## Phase 2 infrastructure

Add to `docker-compose.yml`:

- `redis` for BullMQ
- Optional `worker` service if monitoring is extracted from the API process

See [ROADMAP.md](./ROADMAP.md).