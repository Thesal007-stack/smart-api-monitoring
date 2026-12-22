import { Table, TableForeignKey, TableIndex, } from 'typeorm';
export class InitialSchema1797843350928 {
    name = 'InitialSchema1797843350928';
    async up(queryRunner) {
        await queryRunner.createTable(new Table({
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
        }), true);
        await queryRunner.createTable(new Table({
            name: 'services',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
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
        }), true);
        await queryRunner.createForeignKey('services', new TableForeignKey({
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
        }));
        await queryRunner.createTable(new Table({
            name: 'monitoring_results',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
                { name: 'service_id', type: 'uuid' },
                { name: 'checked_at', type: 'timestamptz' },
                { name: 'success', type: 'boolean' },
                { name: 'status_code', type: 'int', isNullable: true },
                { name: 'response_time_ms', type: 'int' },
                { name: 'error_message', type: 'text', isNullable: true },
                {
                    name: 'created_at',
                    type: 'timestamptz',
                    default: 'now()',
                },
            ],
        }), true);
        await queryRunner.createForeignKey('monitoring_results', new TableForeignKey({
            columnNames: ['service_id'],
            referencedTableName: 'services',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
        }));
        await queryRunner.createIndex('monitoring_results', new TableIndex({
            name: 'IDX_monitoring_results_service_checked_at',
            columnNames: ['service_id', 'checked_at'],
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropIndex('monitoring_results', 'IDX_monitoring_results_service_checked_at');
        await queryRunner.dropTable('monitoring_results', true);
        await queryRunner.dropTable('services', true);
        await queryRunner.dropTable('users', true);
    }
}
//# sourceMappingURL=1797843350928-InitialSchema.js.map