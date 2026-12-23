var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MonitoringScheduler_1;
import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { redactSecretsInText } from '../../shared/redact-secrets.js';
import { MonitoringService } from './monitoring.service.js';
const DEFAULT_TICK_MS = 10_000;
const MIN_TICK_MS = 1_000;
export function resolveMonitoringTickMs() {
    const raw = process.env.MONITORING_TICK_MS;
    if (!raw) {
        return DEFAULT_TICK_MS;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < MIN_TICK_MS) {
        return DEFAULT_TICK_MS;
    }
    return parsed;
}
let MonitoringScheduler = MonitoringScheduler_1 = class MonitoringScheduler {
    monitoringService;
    logger = new Logger(MonitoringScheduler_1.name);
    tickInFlight = false;
    constructor(monitoringService) {
        this.monitoringService = monitoringService;
    }
    async handleTick() {
        if (this.tickInFlight) {
            this.logger.warn('Skipping monitoring tick: previous run still in progress');
            return;
        }
        this.tickInFlight = true;
        try {
            const executed = await this.monitoringService.runDueChecks();
            if (executed > 0) {
                this.logger.log(`Executed ${executed} monitoring check(s)`);
            }
        }
        catch (error) {
            const detail = error instanceof Error
                ? (error.stack ?? error.message ?? 'unknown error')
                : String(error);
            this.logger.error('Monitoring tick failed', redactSecretsInText(detail));
        }
        finally {
            this.tickInFlight = false;
        }
    }
};
__decorate([
    Interval(resolveMonitoringTickMs()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MonitoringScheduler.prototype, "handleTick", null);
MonitoringScheduler = MonitoringScheduler_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [MonitoringService])
], MonitoringScheduler);
export { MonitoringScheduler };
//# sourceMappingURL=monitoring.scheduler.js.map