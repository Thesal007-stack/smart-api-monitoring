import { Repository } from 'typeorm';
import { NotificationLogStatus } from '../../../domain/entities/notification-log-status.enum.js';
import { NotificationLog } from '../../../domain/entities/notification-log.entity.js';
export declare class NotificationLogsRepository {
    private readonly repo;
    constructor(repo: Repository<NotificationLog>);
    recordAttempt(channelId: string, incidentId: string | null, status: NotificationLogStatus, externalMessageId: string | null, errorMessage: string | null): Promise<NotificationLog>;
}
