import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertRule } from '../../domain/entities/alert-rule.entity.js';
import { Incident } from '../../domain/entities/incident.entity.js';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { NotificationChannel } from '../../domain/entities/notification-channel.entity.js';
import { NotificationLog } from '../../domain/entities/notification-log.entity.js';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { NotificationChannelsRepository } from '../../infrastructure/persistence/repositories/notification-channels.repository.js';
import { NotificationLogsRepository } from '../../infrastructure/persistence/repositories/notification-logs.repository.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { RealtimeModule } from '../realtime/realtime.module.js';
import { ServicesModule } from '../services/services.module.js';
import { AlertRulesService } from './alert-rules.service.js';
import { AlertsResolver } from './alerts.resolver.js';
import { AlertsService } from './alerts.service.js';
import { IncidentNotificationService } from './incident-notification.service.js';
import { IncidentsService } from './incidents.service.js';
import { TelegramNotifierService } from './telegram/telegram-notifier.service.js';

@Module({
  imports: [
    RealtimeModule,
    ServicesModule,
    TypeOrmModule.forFeature([
      AlertRule,
      Incident,
      MonitoringResult,
      NotificationChannel,
      NotificationLog,
      MonitoredService,
    ]),
  ],
  providers: [
    AlertRulesRepository,
    IncidentsRepository,
    MonitoringResultsRepository,
    NotificationChannelsRepository,
    NotificationLogsRepository,
    ServicesRepository,
    TelegramNotifierService,
    IncidentNotificationService,
    IncidentsService,
    AlertRulesService,
    AlertsService,
    AlertsResolver,
  ],
  exports: [AlertsService, IncidentsService, TelegramNotifierService],
})
export class AlertsModule {}