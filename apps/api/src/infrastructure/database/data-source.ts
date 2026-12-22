import { config as loadEnv } from 'dotenv';
import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { domainEntities } from '../../domain/entities/index.js';
import { neonEnvFilePaths } from './env-files.js';
import { SnakeNamingStrategy } from './snake-naming.strategy.js';

for (const path of neonEnvFilePaths) {
  loadEnv({ path });
}

/** Neon: use direct (unpooled) connection for migrations — see neon-postgres skill. */
const databaseUrl =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is not set (run `neon deploy` at repo root or copy apps/api/.env.example to .env)',
  );
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: domainEntities,
  migrations: [join(import.meta.dirname, 'migrations', '*.js')],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
});