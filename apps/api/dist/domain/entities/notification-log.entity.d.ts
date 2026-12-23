import { Incident } from './incident.entity.js';
import { NotificationChannel } from './notification-channel.entity.js';
import { NotificationLogStatus } from './notification-log-status.enum.js';
export declare class NotificationLog {
    id: string;
    channel: NotificationChannel;
    incident: Incident | null;
    status: NotificationLogStatus;
    externalMessageId: string | null;
    errorMessage: string | null;
    createdAt: Date;
}
