import { NotificationChannelType } from './notification-channel-type.enum.js';
import { User } from './user.entity.js';
export declare class NotificationChannel {
    id: string;
    user: User;
    label: string | null;
    type: NotificationChannelType;
    chatId: string;
    botTokenEncrypted: string;
    isEnabled: boolean;
    createdAt: Date;
    updatedAt: Date;
}
