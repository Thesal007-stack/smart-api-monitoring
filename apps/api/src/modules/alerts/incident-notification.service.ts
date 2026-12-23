import { Injectable, Logger } from '@nestjs/common';
import { NotificationLogStatus } from '../../domain/entities/notification-log-status.enum.js';
import { NotificationChannelsRepository } from '../../infrastructure/persistence/repositories/notification-channels.repository.js';
import { NotificationLogsRepository } from '../../infrastructure/persistence/repositories/notification-logs.repository.js';
import { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import type { IncidentLifecycleEvent } from './incident-lifecycle.types.js';
import { resolveTelegramBotToken } from './telegram/telegram-bot-token.js';
import {
  formatIncidentOpenedMessage,
  formatIncidentResolvedMessage,
} from './telegram/telegram-incident-messages.js';
import { TelegramNotifierService } from './telegram/telegram-notifier.service.js';

/** Sends Telegram alerts on incident open/resolve (P6-T04 / ALERT-2). */
@Injectable()
export class IncidentNotificationService {
  private readonly logger = new Logger(IncidentNotificationService.name);

  constructor(
    private readonly servicesRepository: ServicesRepository,
    private readonly notificationChannelsRepository: NotificationChannelsRepository,
    private readonly notificationLogsRepository: NotificationLogsRepository,
    private readonly incidentsRepository: IncidentsRepository,
    private readonly telegramNotifier: TelegramNotifierService,
  ) {}

  async notifyLifecycle(
    serviceId: string,
    event: IncidentLifecycleEvent,
  ): Promise<void> {
    if (event.kind !== 'opened' && event.kind !== 'resolved') {
      return;
    }

    const service = await this.servicesRepository.findByIdWithOwner(serviceId);
    if (!service) {
      this.logger.warn(`Skipping notification: service ${serviceId} not found`);
      return;
    }

    const userId = service.user.id;
    const channels =
      await this.notificationChannelsRepository.findEnabledTelegramByUserId(userId);
    if (channels.length === 0) {
      return;
    }

    const envToken = this.telegramNotifier.getDefaultBotToken();
    const text =
      event.kind === 'opened'
        ? formatIncidentOpenedMessage(service, event.incident)
        : formatIncidentResolvedMessage(service, event.incident);

    const incidentId = event.incident.id;
    let anySent = false;

    for (const channel of channels) {
      const botToken = resolveTelegramBotToken(channel.botTokenEncrypted, envToken);
      if (!botToken) {
        await this.notificationLogsRepository.recordAttempt(
          channel.id,
          incidentId,
          NotificationLogStatus.FAILED,
          null,
          'TELEGRAM_BOT_TOKEN is not configured',
        );
        continue;
      }

      const result = await this.telegramNotifier.sendMessage(
        botToken,
        channel.chatId,
        text,
      );

      await this.notificationLogsRepository.recordAttempt(
        channel.id,
        incidentId,
        result.ok ? NotificationLogStatus.SENT : NotificationLogStatus.FAILED,
        result.ok ? result.messageId : null,
        result.ok ? null : result.errorMessage,
      );

      if (result.ok) {
        anySent = true;
      }
    }

    if (anySent) {
      await this.incidentsRepository.markLastNotified(incidentId, new Date());
    }
  }
}