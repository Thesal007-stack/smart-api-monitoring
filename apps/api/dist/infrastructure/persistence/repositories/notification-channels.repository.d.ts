import { Repository } from 'typeorm';
import { NotificationChannel } from '../../../domain/entities/notification-channel.entity.js';
export declare class NotificationChannelsRepository {
    private readonly repo;
    constructor(repo: Repository<NotificationChannel>);
    findEnabledTelegramByUserId(userId: string): Promise<NotificationChannel[]>;
}
