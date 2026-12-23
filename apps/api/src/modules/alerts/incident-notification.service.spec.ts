import { describe, expect, it, vi } from 'vitest';
import { IncidentStatus } from '../../domain/entities/incident-status.enum.js';
import { NotificationLogStatus } from '../../domain/entities/notification-log-status.enum.js';
import type { NotificationChannelsRepository } from '../../infrastructure/persistence/repositories/notification-channels.repository.js';
import type { NotificationLogsRepository } from '../../infrastructure/persistence/repositories/notification-logs.repository.js';
import type { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import type { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { encryptString, getCredentialsKey } from '../../shared/credentials-crypto.js';
import { IncidentNotificationService } from './incident-notification.service.js';
import type { TelegramNotifierService } from './telegram/telegram-notifier.service.js';

describe('IncidentNotificationService', () => {
  it('sends opened alerts to enabled Telegram channels and logs success', async () => {
    const key = getCredentialsKey();
    const servicesRepository = {
      findByIdWithOwner: vi.fn().mockResolvedValue({
        id: 'svc-1',
        name: 'API',
        url: 'https://example.com',
        user: { id: 'user-1' },
      }),
    };
    const notificationChannelsRepository = {
      findEnabledTelegramByUserId: vi.fn().mockResolvedValue([
        {
          id: 'ch-1',
          chatId: '-1001',
          botTokenEncrypted: encryptString('per-channel-token', key),
        },
      ]),
    };
    const notificationLogsRepository = {
      recordAttempt: vi.fn().mockResolvedValue({}),
    };
    const incidentsRepository = {
      markLastNotified: vi.fn().mockResolvedValue(undefined),
    };
    const telegramNotifier = {
      getDefaultBotToken: vi.fn().mockReturnValue('env-token'),
      sendMessage: vi.fn().mockResolvedValue({ ok: true, messageId: '42' }),
    };

    const service = new IncidentNotificationService(
      servicesRepository as unknown as ServicesRepository,
      notificationChannelsRepository as unknown as NotificationChannelsRepository,
      notificationLogsRepository as unknown as NotificationLogsRepository,
      incidentsRepository as unknown as IncidentsRepository,
      telegramNotifier as unknown as TelegramNotifierService,
    );

    await service.notifyLifecycle('svc-1', {
      kind: 'opened',
      incident: {
        id: 'inc-1',
        status: IncidentStatus.OPEN,
        lastErrorMessage: 'down',
        startedAt: new Date(),
        resolvedAt: null,
      } as never,
    });

    expect(telegramNotifier.sendMessage).toHaveBeenCalledWith(
      'per-channel-token',
      '-1001',
      expect.stringContaining('Incident opened'),
    );
    expect(notificationLogsRepository.recordAttempt).toHaveBeenCalledWith(
      'ch-1',
      'inc-1',
      NotificationLogStatus.SENT,
      '42',
      null,
    );
    expect(incidentsRepository.markLastNotified).toHaveBeenCalled();
  });

  it('no-ops when the user has no enabled channels', async () => {
    const servicesRepository = {
      findByIdWithOwner: vi.fn().mockResolvedValue({
        id: 'svc-1',
        name: 'API',
        url: 'https://example.com',
        user: { id: 'user-1' },
      }),
    };
    const notificationChannelsRepository = {
      findEnabledTelegramByUserId: vi.fn().mockResolvedValue([]),
    };
    const telegramNotifier = {
      getDefaultBotToken: vi.fn(),
      sendMessage: vi.fn(),
    };

    const service = new IncidentNotificationService(
      servicesRepository as unknown as ServicesRepository,
      notificationChannelsRepository as unknown as NotificationChannelsRepository,
      {} as NotificationLogsRepository,
      {} as IncidentsRepository,
      telegramNotifier as unknown as TelegramNotifierService,
    );

    await service.notifyLifecycle('svc-1', {
      kind: 'resolved',
      incident: { id: 'inc-1', startedAt: new Date(), resolvedAt: new Date() } as never,
    });

    expect(telegramNotifier.sendMessage).not.toHaveBeenCalled();
  });
});