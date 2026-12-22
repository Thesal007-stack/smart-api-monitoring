var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { computeUptimePercent } from '../../shared/monitoring-stats.js';
const UPTIME_WINDOW_MS = 24 * 60 * 60 * 1000;
let MonitoringUptime24hLoader = class MonitoringUptime24hLoader {
    resultsRepository;
    windowStart;
    loader;
    constructor(resultsRepository) {
        this.resultsRepository = resultsRepository;
        this.windowStart = new Date(Date.now() - UPTIME_WINDOW_MS);
        this.loader = new DataLoader(async (serviceIds) => {
            const countsByService = await this.resultsRepository.countChecksInWindowByServiceIds([...serviceIds], this.windowStart);
            return serviceIds.map((id) => {
                const counts = countsByService.get(id) ?? { total: 0, successful: 0 };
                return computeUptimePercent(counts.successful, counts.total);
            });
        });
    }
    load(serviceId) {
        return this.loader.load(serviceId);
    }
};
MonitoringUptime24hLoader = __decorate([
    Injectable({ scope: Scope.REQUEST }),
    __metadata("design:paramtypes", [MonitoringResultsRepository])
], MonitoringUptime24hLoader);
export { MonitoringUptime24hLoader };
//# sourceMappingURL=monitoring-uptime24h.loader.js.map