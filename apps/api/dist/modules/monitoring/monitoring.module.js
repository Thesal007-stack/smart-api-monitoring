var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { forwardRef, Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { AlertsModule } from '../alerts/alerts.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { RealtimeModule } from '../realtime/realtime.module.js';
import { ServicesModule } from '../services/services.module.js';
import { GraphqlProbeService } from './graphql-probe.service.js';
import { MonitoredServiceResolver } from './monitored-service.resolver.js';
import { MonitoringLatestResultLoader } from './monitoring-latest-result.loader.js';
import { MonitoringUptime24hLoader } from './monitoring-uptime24h.loader.js';
import { MonitoringUptime7dLoader } from './monitoring-uptime7d.loader.js';
import { MonitoringResolver } from './monitoring.resolver.js';
import { MonitoringScheduler } from './monitoring.scheduler.js';
import { MonitoringService } from './monitoring.service.js';
import { ProbeService } from './probe.service.js';
import { RestProbeService } from './rest-probe.service.js';
let MonitoringModule = class MonitoringModule {
};
MonitoringModule = __decorate([
    Module({
        imports: [
            ScheduleModule.forRoot(),
            TypeOrmModule.forFeature([MonitoringResult]),
            AlertsModule,
            RealtimeModule,
            ServicesModule,
            forwardRef(() => AuthModule),
        ],
        providers: [
            MonitoringResultsRepository,
            RestProbeService,
            GraphqlProbeService,
            ProbeService,
            MonitoringService,
            MonitoringScheduler,
            MonitoringLatestResultLoader,
            MonitoringUptime24hLoader,
            MonitoringUptime7dLoader,
            MonitoringResolver,
            MonitoredServiceResolver,
        ],
        exports: [MonitoringService],
    })
], MonitoringModule);
export { MonitoringModule };
//# sourceMappingURL=monitoring.module.js.map