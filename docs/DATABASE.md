# Database schema

**PostgreSQL** with **TypeORM** in `apps/api` (`@nestjs/typeorm`). Table columns use **snake_case** in the database; TypeORM entities use PascalCase classes with an explicit naming strategy.

## Layout

Domain entities and database bootstrap are split per [ARCHITECTURE.md](./ARCHITECTURE.md):

```
apps/api/src/domain/entities/
├── user.entity.ts
├── service.entity.ts
├── monitoring-result.entity.ts
├── alert-rule.entity.ts
├── incident.entity.ts
├── notification-channel.entity.ts
└── notification-log.entity.ts

apps/api/src/infrastructure/database/
├── data-source.ts          # TypeORM CLI (migrations)
├── database.module.ts      # TypeOrmModule.forRootAsync
└── migrations/             # QueryRunner API migration classes (no hand-written SQL)
```

**Rules**

- `synchronize: false` — schema changes only through **migrations**.
- Register entities in `TypeOrmModule.forRoot({ entities: [...] })` or auto-load from `**/*.entity.ts`.
- Use `SnakeNamingStrategy` (or equivalent) so `passwordHash` maps to `password_hash`.

Official reference: [NestJS + TypeORM](https://docs.nestjs.com/techniques/database).

## Phase 1 tables (implement first)

### `users`

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | `@PrimaryGeneratedColumn('uuid')` |
| email | VARCHAR UNIQUE | |
| password_hash | VARCHAR | bcrypt |
| role | ENUM | `USER`, `ADMIN` |
| created_at | TIMESTAMPTZ | `@CreateDateColumn` |
| updated_at | TIMESTAMPTZ | `@UpdateDateColumn` |

### `services`

Monitored API configuration.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| user_id | UUID FK → users | Owner (workspace FK later) |
| name | VARCHAR | Display name |
| type | ENUM | `REST`, `GRAPHQL` |
| url | VARCHAR | Target URL (validated for SSRF) |
| method | VARCHAR | REST: GET, POST, … |
| headers | JSONB | Optional; secrets encrypted |
| body | TEXT | Optional REST body |
| graphql_query | TEXT | GraphQL operation when type = GRAPHQL |
| interval_seconds | INT | Default 60 |
| timeout_ms | INT | Default 10000 |
| is_active | BOOLEAN | Default true |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### `monitoring_results`

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| service_id | UUID FK → services | |
| checked_at | TIMESTAMPTZ | |
| success | BOOLEAN | |
| status_code | INT | Nullable (timeout → null) |
| response_time_ms | INT | |
| error_message | TEXT | Truncated, no secrets |
| created_at | TIMESTAMPTZ | |

Indexes: `(service_id, checked_at DESC)` via `@Index(['serviceId', 'checkedAt'])` on the entity.

## Later tables

### `workspaces`

Group services and members.

### `workspace_members`

| workspace_id | user_id | role |

### `alert_rules`

One rule per service (`service_id` unique).

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| service_id | UUID FK → services | Unique; cascade delete |
| consecutive_failures_threshold | INT | Default 3 |
| consecutive_successes_to_resolve | INT | Default 2 |
| latency_threshold_ms | INT | Nullable; optional latency alert |
| is_enabled | BOOLEAN | Default true |
| created_at / updated_at | TIMESTAMPTZ | |

### `incidents`

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| service_id | UUID FK → services | |
| status | ENUM | `OPEN`, `RESOLVED` |
| started_at | TIMESTAMPTZ | |
| resolved_at | TIMESTAMPTZ | Nullable |
| last_notified_at | TIMESTAMPTZ | Nullable |
| last_error_message | TEXT | Nullable |
| created_at / updated_at | TIMESTAMPTZ | |

Index: `(service_id, status)`.

### `notification_channels`

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| user_id | UUID FK → users | Owner |
| label | VARCHAR | Nullable display name |
| type | ENUM | `TELEGRAM` (extensible) |
| chat_id | VARCHAR | Telegram chat id |
| bot_token_encrypted | TEXT | Encrypted at rest (`CREDENTIALS_KEY`) |
| is_enabled | BOOLEAN | Default true |
| created_at / updated_at | TIMESTAMPTZ | |

### `notification_logs`

Audit of sent alerts.

| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| channel_id | UUID FK → notification_channels | |
| incident_id | UUID FK → incidents | Nullable; `SET NULL` on delete |
| status | ENUM | `SENT`, `FAILED` |
| external_message_id | VARCHAR | Nullable (e.g. Telegram message id) |
| error_message | TEXT | Nullable |
| created_at | TIMESTAMPTZ | |

## Relationships (full model)

```
users ──┬──< workspace_members >── workspaces
        │
        └──< services ──┬──< monitoring_results
                        ├──< alert_rules
                        └──< incidents

notification_channels ──< notification_logs
```

Entity relations: `@ManyToOne` / `@OneToMany` with `@JoinColumn({ name: 'user_id' })` as needed.

## Uptime and latency

- **Availability:** `success_count / total_count` over window (e.g. 24h, 7d).
- **Average / P95 / P99:** Computed from `response_time_ms` on successful checks (see [MONITORING.md](./MONITORING.md)).

## Migrations

Dependencies: `@nestjs/typeorm`, `typeorm`, `pg`.

### Policy: QueryRunner API only

Write migrations as TypeORM **classes** that implement `MigrationInterface`. Use the **QueryRunner API** (`createTable`, `addColumn`, `createIndex`, `createForeignKey`, `dropTable`, etc.) and `Table` / `TableColumn` / `TableIndex` / `TableForeignKey` builders.

**Do not** hand-write SQL in `queryRunner.query('CREATE TABLE ...')` unless there is no QueryRunner equivalent (rare; document the exception in the migration comment).

**Prefer** `migration:create` over `migration:generate`. Auto-generated migrations often emit raw SQL; rewrite them to use the QueryRunner API, or author migrations manually from the start.

Reference: [TypeORM migrations](https://typeorm.io/migrations), [QueryRunner](https://typeorm.io/migrations#using-queryrunner-to-create-and-drop-tables).

### Scripts

```bash
cd apps/api
npm run migration:create -- src/infrastructure/database/migrations/InitialSchema
npm run migration:run
npm run migration:revert   # optional, local only
```

### Workflow

1. Add or change entities under `src/domain/entities/` (source of truth for shape).
2. `migration:create` a new class with a timestamped name.
3. Implement `up()` / `down()` with QueryRunner methods; `down()` reverses `up()` in safe order (drop FKs → indexes → tables).
4. Run `migration:run` locally, in CI, and before deploy.

### Example (phase 1 excerpt)

```typescript
import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class Initial1734780000000 implements MigrationInterface {
  name = 'Initial1734780000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          { name: 'email', type: 'varchar', isUnique: true },
          { name: 'password_hash', type: 'varchar' },
          {
            name: 'role',
            type: 'enum',
            enum: ['USER', 'ADMIN'],
            default: `'USER'`,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamptz',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'services',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, default: 'gen_random_uuid()' },
          { name: 'user_id', type: 'uuid' },
          { name: 'name', type: 'varchar' },
          { name: 'type', type: 'enum', enum: ['REST', 'GRAPHQL'] },
          { name: 'url', type: 'varchar' },
          { name: 'method', type: 'varchar', default: `'GET'` },
          { name: 'headers', type: 'jsonb', isNullable: true },
          { name: 'body', type: 'text', isNullable: true },
          { name: 'graphql_query', type: 'text', isNullable: true },
          { name: 'interval_seconds', type: 'int', default: 60 },
          { name: 'timeout_ms', type: 'int', default: 10000 },
          { name: 'is_active', type: 'boolean', default: true },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'services',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'monitoring_results',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, default: 'gen_random_uuid()' },
          { name: 'service_id', type: 'uuid' },
          { name: 'checked_at', type: 'timestamptz' },
          { name: 'success', type: 'boolean' },
          { name: 'status_code', type: 'int', isNullable: true },
          { name: 'response_time_ms', type: 'int' },
          { name: 'error_message', type: 'text', isNullable: true },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'monitoring_results',
      new TableForeignKey({
        columnNames: ['service_id'],
        referencedTableName: 'services',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex(
      'monitoring_results',
      new TableIndex({
        name: 'IDX_monitoring_results_service_checked_at',
        columnNames: ['service_id', 'checked_at'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex(
      'monitoring_results',
      'IDX_monitoring_results_service_checked_at',
    );
    await queryRunner.dropTable('monitoring_results', true);
    await queryRunner.dropTable('services', true);
    await queryRunner.dropTable('users', true);
  }
}
```

Later schema changes: use `addColumn`, `changeColumn`, `createTable` for new tables, and matching `dropColumn` / `dropTable` in `down()`.

Connection uses `DATABASE_URL` or discrete `DB_*` vars in `apps/api/.env` ([DEPLOYMENT.md](./DEPLOYMENT.md)).