import { NotificationChannelsRepository } from '../../infrastructure/persistence/repositories/notification-channels.repository.js';
import { NotificationLogsRepository } from '../../infrastructure/persistence/repositories/notification-logs.repository.js';
import { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import type { IncidentLifecycleEvent } from './incident-lifecycle.types.js';
import { TelegramNotifierService } from './telegram/telegram-notifier.service.js';
export declare class IncidentNotificationService {
    private readonly servicesRepository;
    private readonly notificationChannelsRepository;
    private readonly notificationLogsRepository;
    private readonly incidentsRepository;
    private readonly telegramNotifier;
    private readonly logger;
    constructor(servicesRepository: ServicesRepository, notificationChannelsRepository: NotificationChannelsRepository, notificationLogsRepository: NotificationLogsRepository, incidentsRepository: IncidentsRepository, telegramNotifier: TelegramNotifierService);
    notifyLifecycle(serviceId: string, event: IncidentLifecycleEvent): Promise<void>;
}
