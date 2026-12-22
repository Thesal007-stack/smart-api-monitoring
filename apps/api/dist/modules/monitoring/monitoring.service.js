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
import { ProbeService } from './probe.service.js';
let MonitoringService = class MonitoringService {
    servicesService;
    probeService;
    monitoringResultsRepository;
    constructor(servicesService, probeService, monitoringResultsRepository) {
        this.servicesService = servicesService;
        this.probeService = probeService;
        this.monitoringResultsRepository = monitoringResultsRepository;
    }
    async runCheck(serviceId) {
        const service = await this.servicesService.getByIdForMonitoring(serviceId);
        const outcome = await this.probeService.probe(service);
        return this.monitoringResultsRepository.recordCheck(service, outcome);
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
};
MonitoringService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ServicesService,
        ProbeService,
        MonitoringResultsRepository])
], MonitoringService);
export { MonitoringService };
//# sourceMappingURL=monitoring.service.js.map