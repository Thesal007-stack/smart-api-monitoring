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
| `CREDENTIALS_KEY` | long random string | AES key material for encrypted service header values at rest |
| `TELEGRAM_BOT_TOKEN` | (optional) | Default bot token for incident Telegram alerts ([ALERT_SYSTEM.md](./ALERT_SYSTEM.md)) |
| `PORT` | `3001` | HTTP listen |
| `OBSERVE_APP_KEY` | (optional) | NestJS Observe telemetry |

**`apps/web/.env`**

| Variable | Example | Purpose |
|----------|---------|---------|
| `API_URL` | `http://localhost:3001` | **Dev only:** Next rewrite target for `/api/*` (includes **`/api/graphql`**) |

The web app never hard-codes the API host in client code: Apollo uses relative **`/api/graphql`**.

- **Local dev:** `apps/web/next.config.ts` rewrites `/api/:path*` → `${API_URL}/api/:path*` so you can run web and API without NGINX.
- **Smart API (production / prod-like):** use **NGINX** as the API gateway on the public host; do **not** rely on Next rewrites for `/api/*`. NGINX serves Next.js for `/` and forwards `/api/*` (including GraphQL) to NestJS.

Run TypeORM migrations (QueryRunner API classes in `src/infrastructure/database/migrations/`) after Postgres is up:

```bash
npm run build:contracts
cd apps/api && npm run migration:run
```

Start stack:

```bash
npm run dev
```

- Web: `http://localhost:8080`
- API: `http://localhost:3001/api`

### Sign-in with Neon (dev)

The API reads **`DATABASE_URL` from repo-root `.env.local`** (then `apps/api/.env`; later file wins if both define the same key). Prefer keeping **`DATABASE_URL` only in `.env.local`** so you do not accidentally point at local Docker Postgres.

`Invalid email or password` means the email is missing in **that** database or the password does not match.

1. **New user:** open `/register`, create an account (password: 8+ chars, upper, lower, digit), then sign in with the same email and password.
2. **Seed admins:** in `apps/api/.env` set `SEED_SUPER_ADMIN_PASSWORD` (same rules as register), then:

   ```bash
   cd apps/api && npm run build && npm run seed:super-admins
   ```

   Sign in as `superadmin1@acme.local` (…`4@acme.local`) with that password. Re-running the seed **updates** passwords for existing seed users.

## Production (outline)

1. Build images for `api` and `web` (multi-stage Dockerfiles per app).
2. Managed PostgreSQL; `DATABASE_URL` from secrets manager.
3. Set `JWT_SECRET`, encryption key for credentials; browser GraphQL URL is **`https://<your-host>/api/graphql`** (same origin as the dashboard via NGINX).
4. **NGINX** as API gateway on ports 80/443: TLS termination, route `/` → web container, `/api/` → API container.

### NGINX gateway (example)

Illustrative server block — adjust hostnames and upstream ports for your environment:

```nginx
upstream smart_api_web {
  server web:8080;
}

upstream smart_api_nest {
  server api:3001;
}

server {
  listen 443 ssl http2;
  server_name monitor.example.com;

  # ssl_certificate ...;

  location /api/ {
    proxy_pass http://smart_api_nest;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location / {
    proxy_pass http://smart_api_web;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Nest listens with global prefix `api`, so a client request to `https://monitor.example.com/api/graphql` is forwarded to the API process as `/api/graphql`.

## GitHub Actions (recommended)

- On PR: `npm ci`, `npm run build:contracts`, `npm run build`, `npm test` (api), lint web
- On main: build and push container images; deploy to target environment

## Phase 2 infrastructure

Add to `docker-compose.yml`:

- `redis` for BullMQ
- Optional `worker` service if monitoring is extracted from the API process

See [ROADMAP.md](./ROADMAP.md).