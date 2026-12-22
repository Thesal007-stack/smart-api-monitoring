# Authentication and authorization

## Stack

- **JWT** access tokens (short-lived; refresh tokens optional later)
- **Passport** (`passport-jwt` strategy) in NestJS
- **bcrypt** for password hashing
- GraphQL guards on protected resolvers

## Registration and login

1. `register` mutation: validate email/password (Zod in `@acme/contracts`), hash password, create `users` row, return JWT.
2. `login` mutation: verify credentials, return JWT.
3. Client stores token (httpOnly cookie recommended for production; memory/localStorage acceptable for v1 dev).

### Login rate limiting

Brute-force protection on the **`login`** mutation only:

| Limit | Value |
|-------|--------|
| Max attempts | **5 per minute** |
| Scope | Per client (IP), using the request as seen by Nest after the NGINX gateway |
| Implementation | `@nestjs/throttler` on `AuthResolver.login` ([P8-T09](./TASKS.md)) |

When exceeded, respond with GraphQL error / HTTP **429** (throttler default). **`register`** is not covered by this limit in v1 (can add separately if abuse appears). Ensure NGINX forwards `X-Forwarded-For` so per-IP limits work behind the gateway ([DEPLOYMENT.md](./DEPLOYMENT.md)).

## JWT payload (minimum)

```json
{
  "sub": "<user-uuid>",
  "email": "user@example.com",
  "role": "USER"
}
```

Sign with `JWT_SECRET` from environment. Set expiration (e.g. 1h access).

## NestJS integration

- Global or per-resolver `@UseGuards(GqlAuthGuard)`
- `@CurrentUser()` decorator to inject `sub` / full user
- `StandardSchemaValidationPipe` for any REST endpoints alongside GraphQL

## Authorization (RBAC)

| Role | Permissions |
|------|-------------|
| USER | CRUD own `services`, view own results |
| ADMIN | All users’ services (v1 optional); manage system settings later |

**Workspaces (later):** `workspace_members.role` (`OWNER`, `MEMBER`, `VIEWER`) scoped to services in that workspace.

## Logout

- Client removes token.
- Optional: token blocklist in Redis (Phase 2) for stolen-token revocation.

## Security checklist

- Password minimum length and complexity in shared schema
- Login rate limit: **5 attempts per minute** (`@nestjs/throttler`)
- Never return `password_hash` in GraphQL
- Use HTTPS in production (TLS at NGINX); secure cookies with `SameSite` and `Secure`

Reference: [NestJS authentication](https://docs.nestjs.com/security/authentication.md).