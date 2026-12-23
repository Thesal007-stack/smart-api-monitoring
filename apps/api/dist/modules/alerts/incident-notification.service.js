var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var IncidentNotificationService_1;
import { Injectable, Logger } from '@nestjs/common';
import { NotificationLogStatus } from '../../domain/entities/notification-log-status.enum.js';
import { NotificationChannelsRepository } from '../../infrastructure/persistence/repositories/notification-channels.repository.js';
import { NotificationLogsRepository } from '../../infrastructure/persistence/repositories/notification-logs.repository.js';
import { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { resolveTelegramBotToken } from './telegram/telegram-bot-token.js';
import { formatIncidentOpenedMessage, formatIncidentResolvedMessage, } from './telegram/telegram-incident-messages.js';
import { TelegramNotifierService } from './telegram/telegram-notifier.service.js';
let IncidentNotificationService = IncidentNotificationService_1 = class IncidentNotificationService {
    servicesRepository;
    notificationChannelsRepository;
    notificationLogsRepository;
    incidentsRepository;
    telegramNotifier;
    logger = new Logger(IncidentNotificationService_1.name);
    constructor(servicesRepository, notificationChannelsRepository, notificationLogsRepository, incidentsRepository, telegramNotifier) {
        this.servicesRepository = servicesRepository;
        this.notificationChannelsRepository = notificationChannelsRepository;
        this.notificationLogsRepository = notificationLogsRepository;
        this.incidentsRepository = incidentsRepository;
        this.telegramNotifier = telegramNotifier;
    }
    async notifyLifecycle(serviceId, event) {
        if (event.kind !== 'opened' && event.kind !== 'resolved') {
            return;
        }
        const service = await this.servicesRepository.findByIdWithOwner(serviceId);
        if (!service) {
            this.logger.warn(`Skipping notification: service ${serviceId} not found`);
            return;
        }
        const userId = service.user.id;
        const channels = await this.notificationChannelsRepository.findEnabledTelegramByUserId(userId);
        if (channels.length === 0) {
            return;
        }
        const envToken = this.telegramNotifier.getDefaultBotToken();
        const text = event.kind === 'opened'
            ? formatIncidentOpenedMessage(service, event.incident)
            : formatIncidentResolvedMessage(service, event.incident);
        const incidentId = event.incident.id;
        let anySent = false;
        for (const channel of channels) {
            const botToken = resolveTelegramBotToken(channel.botTokenEncrypted, envToken);
            if (!botToken) {
                await this.notificationLogsRepository.recordAttempt(channel.id, incidentId, NotificationLogStatus.FAILED, null, 'TELEGRAM_BOT_TOKEN is not configured');
                continue;
            }
            const result = await this.telegramNotifier.sendMessage(botToken, channel.chatId, text);
            await this.notificationLogsRepository.recordAttempt(channel.id, incidentId, result.ok ? NotificationLogStatus.SENT : NotificationLogStatus.FAILED, result.ok ? result.messageId : null, result.ok ? null : result.errorMessage);
            if (result.ok) {
                anySent = true;
            }
        }
        if (anySent) {
            await this.incidentsRepository.markLastNotified(incidentId, new Date());
        }
    }
};
IncidentNotificationService = IncidentNotificationService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ServicesRepository,
        NotificationChannelsRepository,
        NotificationLogsRepository,
        IncidentsRepository,
        TelegramNotifierService])
], IncidentNotificationService);
export { IncidentNotificationService };
//# sourceMappingURL=incident-notification.service.js.map