# Alert system (Phase 2+)

Not required for the first milestone; design is fixed early so monitoring and schema stay compatible.

## Goals

- Detect sustained failures, not single blips
- Notify developers via Telegram (extensible to email/Slack later)
- Track incidents from open to resolved

## Alert conditions

| Rule | Default | Storage |
|------|---------|---------|
| Consecutive failures to open incident | 3 | `alert_rules` |
| Consecutive successes to resolve | 2 | `alert_rules` |
| Optional: latency above threshold | off | `alert_rules` |

Evaluation runs after each `monitoring_results` insert.

## Incident lifecycle

```
OK ──(N failures)──► OPEN ──(M successes)──► RESOLVED
```

`incidents` table: `service_id`, `status`, `started_at`, `resolved_at`, `last_notified_at`.

## Notification channels

`notification_channels`:

- `type`: `TELEGRAM`
- `config`: encrypted bot token reference + `chat_id`
- Linked to user or workspace

## Telegram

1. User creates bot via BotFather, stores token securely.
2. Platform sends messages on:
   - Incident opened (service name, URL, last error)
   - Incident resolved (downtime duration)

`notification_logs` records message id, status, timestamp.

## Dashboard

- List active incidents
- Link to service detail and recent results
- (Phase 7) Real-time incident toast via subscription

## Future

- BullMQ job queue for notification retries
- Escalation policies and on-call rotations