import { join } from 'node:path';

/** `apps/api` package root (works from compiled `dist/infrastructure/database`). */
const apiPackageRoot = join(import.meta.dirname, '../../..');

/** Monorepo root (`acme-graphql/`). */
const monorepoRoot = join(apiPackageRoot, '../..');

/**
 * `.env.local` at repo root is written by `neon deploy` / `neon init` (Neon Postgres).
 * `apps/api/.env` holds app-only vars (JWT_SECRET, PORT).
 */
export const neonEnvFilePaths = [
  join(monorepoRoot, '.env.local'),
  join(apiPackageRoot, '.env'),
] as const;