var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { ServicesService } from '../services/services.service.js';
import { MonitoringResultObject, toMonitoringResultObject } from './monitoring.model.js';
import { MonitoringService } from './monitoring.service.js';
let MonitoringResolver = class MonitoringResolver {
    monitoringService;
    servicesService;
    constructor(monitoringService, servicesService) {
        this.monitoringService = monitoringService;
        this.servicesService = servicesService;
    }
    async runCheckNow(user, serviceId) {
        await this.servicesService.getForUser(serviceId, user.id);
        const result = await this.monitoringService.runCheck(serviceId);
        return toMonitoringResultObject(result);
    }
};
__decorate([
    UseGuards(GqlAuthGuard),
    Mutation(() => MonitoringResultObject, {
        description: 'Run an immediate health probe for a service you own',
    }),
    __param(0, CurrentUser()),
    __param(1, Args('serviceId', { type: () => ID })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String]),
    __metadata("design:returntype", Promise)
], MonitoringResolver.prototype, "runCheckNow", null);
MonitoringResolver = __decorate([
    Resolver(),
    __metadata("design:paramtypes", [MonitoringService,
        ServicesService])
], MonitoringResolver);
export { MonitoringResolver };
//# sourceMappingURL=monitoring.resolver.js.map