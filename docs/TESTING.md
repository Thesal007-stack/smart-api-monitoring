# Testing strategy

## Tools

| App | Runner | HTTP e2e |
|-----|--------|----------|
| `apps/api` | Vitest | Supertest |
| `apps/web` | (add) Vitest or Playwright for UI later | — |

The SRS mentions Jest; this repo’s API already uses **Vitest** (`npm test -w api`). Treat Vitest as the standard unless a module explicitly requires Jest compatibility.

## Pyramid

1. **Unit** — probe parsing, SSRF checks, uptime math, auth password validation  
2. **Integration** — TypeORM repositories against a test PostgreSQL DB (Testcontainers recommended)  
3. **E2E** — GraphQL mutations + scheduler tick → result row  

## Critical test cases

### Authentication

- Register with valid data creates user
- Login returns JWT; wrong password fails
- Protected query without token returns UNAUTHENTICATED

### Services

- Create REST and GraphQL service records
- Update interval/timeout
- Delete cascades or blocks per schema rules

### Monitoring

- REST 200 → `success: true`
- REST 500 → `success: false`
- GraphQL body with `errors` → `success: false`
- Timeout → `success: false`, no status code
- SSRF blocked for `http://127.0.0.1`

### Dashboard (API-level)

- `dashboardSummary` counts match seeded results
- `latencyStats` percentiles on fixture data

## Running tests

```bash
npm run test -w api
npm run test:e2e -w api
```

## CI

Fail PR if tests or `npm run build` fail. Cache `node_modules` via lockfile.

## Contracts package

Add unit tests for Zod schemas in `packages/contracts` when schemas grow (invalid URLs, intervals &lt; 10s, etc.).