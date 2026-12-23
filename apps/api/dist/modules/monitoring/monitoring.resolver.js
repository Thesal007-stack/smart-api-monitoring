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
import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { ServicesService } from '../services/services.service.js';
import { DashboardSummaryObject, LatencyStatsObject, MonitoringResultObject, MonitoringResultsPageObject, toMonitoringResultObject, } from './monitoring.model.js';
import { MonitoringService } from './monitoring.service.js';
import { StatsPeriod } from './stats-period.enum.js';
let MonitoringResolver = class MonitoringResolver {
    monitoringService;
    servicesService;
    constructor(monitoringService, servicesService) {
        this.monitoringService = monitoringService;
        this.servicesService = servicesService;
    }
    async dashboardSummary(user) {
        return this.monitoringService.getDashboardSummaryForUser(user.id);
    }
    async monitoringResults(user, serviceId, limit, cursor) {
        await this.servicesService.getForUser(serviceId, user.id);
        const page = await this.monitoringService.listResults(serviceId, limit, cursor ?? null);
        return {
            items: page.items.map(toMonitoringResultObject),
            nextCursor: page.nextCursor,
        };
    }
    async latencyStats(user, serviceId, period) {
        await this.servicesService.getForUser(serviceId, user.id);
        return this.monitoringService.getLatencyStats(serviceId, period);
    }
    async runCheckNow(user, serviceId) {
        await this.servicesService.getForUser(serviceId, user.id);
        const result = await this.monitoringService.runCheck(serviceId);
        return toMonitoringResultObject(result);
    }
};
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => DashboardSummaryObject, {
        description: 'Aggregate health counts for your monitored services',
    }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User]),
    __metadata("design:returntype", Promise)
], MonitoringResolver.prototype, "dashboardSummary", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => MonitoringResultsPageObject, {
        description: 'Paginated monitoring history for a service you own',
    }),
    __param(0, CurrentUser()),
    __param(1, Args('serviceId', { type: () => ID })),
    __param(2, Args('limit', { type: () => Int, nullable: true, defaultValue: 20 })),
    __param(3, Args('cursor', { type: () => String, nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String, Number, Object]),
    __metadata("design:returntype", Promise)
], MonitoringResolver.prototype, "monitoringResults", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => LatencyStatsObject, {
        description: 'Response-time aggregates for successful checks in a rolling window',
    }),
    __param(0, CurrentUser()),
    __param(1, Args('serviceId', { type: () => ID })),
    __param(2, Args('period', { type: () => StatsPeriod, defaultValue: StatsPeriod.HOURS_24 })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String, String]),
    __metadata("design:returntype", Promise)
], MonitoringResolver.prototype, "latencyStats", null);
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