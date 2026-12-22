/**
 * Dev seed identities (ADMIN role — highest privilege in v1).
 * All emails share one password: `SEED_SUPER_ADMIN_PASSWORD` (or `SEED_ADMIN_PASSWORD`)
 * in `apps/api/.env`. Set it, run `npm run seed:super-admins`, then sign in on `/login`.
 */
export const SUPER_ADMIN_SEED_EMAILS = [
  'superadmin1@acme.local',
  'superadmin2@acme.local',
  'superadmin3@acme.local',
  'superadmin4@acme.local',
] as const;