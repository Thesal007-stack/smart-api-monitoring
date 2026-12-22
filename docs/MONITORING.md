# Monitoring engine

Implemented as a **NestJS module** inside `apps/api` (extract to a worker later if load requires it).

## Components

| Piece | Technology |
|-------|------------|
| Scheduling | `@nestjs/schedule` (`@Interval` / dynamic cron per service) |
| HTTP client | Axios |
| Persistence | TypeORM → `monitoring_results` |
| Orchestration | `MonitoringService` + `ProbeService` |

## Check lifecycle

1. Load active `services` due for a check (last check + `interval_seconds`).
2. Resolve probe configuration (URL, method, headers, timeout).
3. Run SSRF validation (see Security).
4. Execute probe:
   - **REST:** HTTP request; success typically 2xx (configurable later).
   - **GraphQL:** POST JSON `{ "query": "..." }`; failure if HTTP non-2xx **or** `errors` array present in body.
5. Record `response_time_ms`, `status_code`, `success`, optional `error_message`.
6. (Phase 2) Emit subscription event; evaluate alert rules.

## REST rules

- Respect `method`, `headers`, `body`, `timeout_ms`.
- Store status code even on failure.
- Timeouts → `success: false`, `error_message: "timeout"`, null `status_code`.

## GraphQL rules

- Send operation from `graphql_query` (and variables JSON when added).
- Parse response JSON; any GraphQL-level `errors` → failed check even if HTTP 200.

## Availability

For period \(T\):

\[
\text{uptime\%} = \frac{\text{checks with } success = true}{\text{total checks in } T} \times 100
\]

Define “healthy” for dashboard: **latest check** `success = true`.

## Performance metrics

From `monitoring_results.response_time_ms` (successful checks only unless noted):

| Metric | Definition |
|--------|------------|
| Average | Mean over window |
| P95 | 95th percentile |
| P99 | 99th percentile |

Expose via GraphQL `latencyStats` for Recharts time series (bucket by time).

## Reliability

- Require **N consecutive failures** before opening an incident (default N = 3, configurable in `alert_rules` Phase 2).
- Recovery: M consecutive successes before closing incident.

## Security (SSRF)

Before any outbound request:

- Resolve hostname; **reject** private ranges (RFC1918, loopback, link-local, metadata IPs) unless `allow_private` flag added for enterprise later.
- Block non-HTTP(S) schemes.
- Do not follow redirects to private IPs (limit redirects or re-validate each hop).

## Credentials

- Sensitive header values encrypted at rest (application-level encryption key in env).
- Never log full headers or bodies containing secrets.

## Default configuration

| Setting | Default |
|---------|---------|
| Interval | 60 seconds |
| Timeout | 10 000 ms |

## Testing

- Unit: probe logic with mocked Axios
- Integration: local httpbin or mock server in Vitest
- E2E: register service pointing to test fixture

See [TESTING.md](./TESTING.md).