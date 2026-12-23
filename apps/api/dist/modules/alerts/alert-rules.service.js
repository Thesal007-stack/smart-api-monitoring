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
import { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import { ServicesService } from '../services/services.service.js';
let AlertRulesService = class AlertRulesService {
    alertRulesRepository;
    servicesService;
    constructor(alertRulesRepository, servicesService) {
        this.alertRulesRepository = alertRulesRepository;
        this.servicesService = servicesService;
    }
    async getForService(serviceId, userId) {
        await this.servicesService.getForUser(serviceId, userId);
        return this.alertRulesRepository.findByServiceId(serviceId);
    }
    async upsertForService(serviceId, userId, input) {
        await this.servicesService.getForUser(serviceId, userId);
        return this.alertRulesRepository.upsertForService(serviceId, {
            consecutiveFailuresThreshold: input.consecutiveFailuresThreshold,
            consecutiveSuccessesToResolve: input.consecutiveSuccessesToResolve,
            latencyThresholdMs: input.latencyThresholdMs ?? null,
            isEnabled: input.isEnabled,
        });
    }
};
AlertRulesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [AlertRulesRepository,
        ServicesService])
], AlertRulesService);
export { AlertRulesService };
//# sourceMappingURL=alert-rules.service.js.map