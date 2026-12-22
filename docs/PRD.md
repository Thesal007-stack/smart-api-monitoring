# Product Requirements Document (PRD)

## Product vision

Smart API Monitoring Platform helps development teams watch REST and GraphQL endpoints from one place: availability, latency, failure patterns, and alerts when something breaks.

## Target users

- Backend and full-stack developers who own services
- Team leads who need uptime and latency visibility
- On-call engineers who need timely failure notifications (later phases)

## Goals

1. Register external APIs (REST or GraphQL) with safe, configurable checks.
2. Run scheduled health checks and store historical results.
3. Present a clear dashboard: healthy vs unhealthy, response times, uptime.
4. Notify when thresholds are breached (Phase 2+).
5. Stream live updates to the dashboard (Phase 2+).

## Non-goals (v1)

- Synthetic browser testing or multi-region probes
- Full APM replacement (OpenTelemetry is Phase 3)
- Private network scanning or unconstrained internal URL monitoring (SSRF rules apply)

## Success metrics

- Time to register a new endpoint under 2 minutes
- Check interval configurable (default 60s)
- Dashboard reflects latest check within one interval after a failure
- False-positive incidents minimized via consecutive-failure rules

## Modules (summary)

| Module | v1 scope |
|--------|----------|
| Authentication | Register, login, JWT, roles |
| API management | CRUD monitored services, intervals, timeouts |
| Monitoring engine | Scheduled checks, store results |
| Dashboard | Counts, charts, history |
| Alert system | Later: Telegram, incidents |
| Real-time | Later: GraphQL subscriptions |

Detailed behavior: [SRS.md](./SRS.md). Implementation order: [ROADMAP.md](./ROADMAP.md).