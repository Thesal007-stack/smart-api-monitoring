var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
let AlertsModule = class AlertsModule {
};
AlertsModule = __decorate([
    Module({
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
], AlertsModule);
export { AlertsModule };
//# sourceMappingURL=alerts.module.js.map