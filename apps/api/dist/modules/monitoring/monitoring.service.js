var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { ServicesService } from '../services/services.service.js';
import { isMonitoringCheckDue } from './monitoring-due.util.js';
import { decodeMonitoringResultsCursor, encodeMonitoringResultsCursor, } from '../../shared/monitoring-results-cursor.js';
import { computeLatencyStats, computeUptimePercent } from '../../shared/monitoring-stats.js';
import { AlertsService } from '../alerts/alerts.service.js';
import { RealtimePublisher } from '../realtime/realtime.publisher.js';
import { ProbeService } from './probe.service.js';
import { statsPeriodToDurationMs } from './stats-period.enum.js';
const DEFAULT_RESULTS_PAGE_SIZE = 20;
const MAX_RESULTS_PAGE_SIZE = 100;
const MS_PER_HOUR = 60 * 60 * 1000;
const UPTIME_24H_MS = 24 * MS_PER_HOUR;
let MonitoringService = class MonitoringService {
    servicesService;
    probeService;
    monitoringResultsRepository;
    alertsService;
    realtimePublisher;
    constructor(servicesService, probeService, monitoringResultsRepository, alertsService, realtimePublisher) {
        this.servicesService = servicesService;
        this.probeService = probeService;
        this.monitoringResultsRepository = monitoringResultsRepository;
        this.alertsService = alertsService;
        this.realtimePublisher = realtimePublisher;
    }
    async runCheck(serviceId) {
        const service = await this.servicesService.getByIdForMonitoring(serviceId);
        const outcome = await this.probeService.probe(service);
        const result = await this.monitoringResultsRepository.recordCheck(service, outcome);
        await this.alertsService.evaluateAfterCheck(service.id, result);
        await this.realtimePublisher.publishServiceStatusUpdated(service.user.id, service.id, result);
        return result;
    }
    async runDueChecks(now = new Date()) {
        const services = await this.servicesService.listActive();
        const lastCheckedByService = await this.monitoringResultsRepository.findLatestCheckedAtByServiceIds(services.map((service) => service.id));
        let executed = 0;
        for (const service of services) {
            const lastCheckedAt = lastCheckedByService.get(service.id);
            if (!isMonitoringCheckDue(service.intervalSeconds, lastCheckedAt, now)) {
                continue;
            }
            await this.runCheck(service.id);
            executed += 1;
        }
        return executed;
    }
    async listResults(serviceId, limit = DEFAULT_RESULTS_PAGE_SIZE, cursor = null) {
        const pageSize = Math.min(Math.max(limit, 1), MAX_RESULTS_PAGE_SIZE);
        const after = cursor ? decodeMonitoringResultsCursor(cursor) : null;
        const { items, hasNextPage } = await this.monitoringResultsRepository.findHistoryPage(serviceId, pageSize, after);
        const last = items.at(-1);
        const nextCursor = hasNextPage && last
            ? encodeMonitoringResultsCursor({ checkedAt: last.checkedAt, id: last.id })
            : null;
        return { items, nextCursor };
    }
    async getUptime24h(serviceId, now = new Date()) {
        const since = new Date(now.getTime() - UPTIME_24H_MS);
        const counts = await this.monitoringResultsRepository.countChecksInWindow(serviceId, since);
        return computeUptimePercent(counts.successful, counts.total);
    }
    async getDashboardSummaryForUser(userId) {
        const services = await this.servicesService.listForUser(userId);
        const latestByServiceId = await this.monitoringResultsRepository.findLatestByServiceIds(services.map((service) => service.id));
        let healthyCount = 0;
        let unhealthyCount = 0;
        for (const service of services) {
            const latest = latestByServiceId.get(service.id);
            if (!latest) {
                continue;
            }
            if (latest.success) {
                healthyCount += 1;
            }
            else {
                unhealthyCount += 1;
            }
        }
        return {
            totalServices: services.length,
            healthyCount,
            unhealthyCount,
        };
    }
    async getLatencyStats(serviceId, period, now = new Date()) {
        const since = new Date(now.getTime() - statsPeriodToDurationMs(period));
        const responseTimesMs = await this.monitoringResultsRepository.findSuccessfulResponseTimesInWindow(serviceId, since);
        return { period, ...computeLatencyStats(responseTimesMs) };
    }
};
MonitoringService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ServicesService,
        ProbeService,
        MonitoringResultsRepository,
        AlertsService,
        RealtimePublisher])
], MonitoringService);
export { MonitoringService };
//# sourceMappingURL=monitoring.service.js.map