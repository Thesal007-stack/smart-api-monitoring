import { Table, TableForeignKey, TableIndex, } from 'typeorm';
export class AlertSchema1797998525785 {
    name = 'AlertSchema1797998525785';
    async up(queryRunner) {
        await queryRunner.createTable(new Table({
            name: 'alert_rules',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
                { name: 'service_id', type: 'uuid', isUnique: true },
                { name: 'consecutive_failures_threshold', type: 'int', default: 3 },
                { name: 'consecutive_successes_to_resolve', type: 'int', default: 2 },
                { name: 'latency_threshold_ms', type: 'int', isNullable: true },
                { name: 'is_enabled', type: 'boolean', default: true },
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
        await queryRunner.createForeignKey('alert_rules', new TableForeignKey({
            columnNames: ['service_id'],
            referencedTableName: 'services',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
        }));
        await queryRunner.createTable(new Table({
            name: 'incidents',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
                { name: 'service_id', type: 'uuid' },
                {
                    name: 'status',
                    type: 'enum',
                    enum: ['OPEN', 'RESOLVED'],
                },
                { name: 'started_at', type: 'timestamptz' },
                { name: 'resolved_at', type: 'timestamptz', isNullable: true },
                { name: 'last_notified_at', type: 'timestamptz', isNullable: true },
                { name: 'last_error_message', type: 'text', isNullable: true },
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
        await queryRunner.createForeignKey('incidents', new TableForeignKey({
            columnNames: ['service_id'],
            referencedTableName: 'services',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
        }));
        await queryRunner.createIndex('incidents', new TableIndex({
            name: 'IDX_incidents_service_status',
            columnNames: ['service_id', 'status'],
        }));
        await queryRunner.createTable(new Table({
            name: 'notification_channels',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
                { name: 'user_id', type: 'uuid' },
                { name: 'label', type: 'varchar', isNullable: true },
                {
                    name: 'type',
                    type: 'enum',
                    enum: ['TELEGRAM'],
                },
                { name: 'chat_id', type: 'varchar' },
                { name: 'bot_token_encrypted', type: 'text' },
                { name: 'is_enabled', type: 'boolean', default: true },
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
        await queryRunner.createForeignKey('notification_channels', new TableForeignKey({
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
        }));
        await queryRunner.createTable(new Table({
            name: 'notification_logs',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
                { name: 'channel_id', type: 'uuid' },
                { name: 'incident_id', type: 'uuid', isNullable: true },
                {
                    name: 'status',
                    type: 'enum',
                    enum: ['SENT', 'FAILED'],
                },
                { name: 'external_message_id', type: 'varchar', isNullable: true },
                { name: 'error_message', type: 'text', isNullable: true },
                {
                    name: 'created_at',
                    type: 'timestamptz',
                    default: 'now()',
                },
            ],
        }), true);
        await queryRunner.createForeignKey('notification_logs', new TableForeignKey({
            columnNames: ['channel_id'],
            referencedTableName: 'notification_channels',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
        }));
        await queryRunner.createForeignKey('notification_logs', new TableForeignKey({
            columnNames: ['incident_id'],
            referencedTableName: 'incidents',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropTable('notification_logs', true);
        await queryRunner.dropTable('notification_channels', true);
        await queryRunner.dropIndex('incidents', 'IDX_incidents_service_status');
        await queryRunner.dropTable('incidents', true);
        await queryRunner.dropTable('alert_rules', true);
    }
}
//# sourceMappingURL=1797998525785-AlertSchema.js.map