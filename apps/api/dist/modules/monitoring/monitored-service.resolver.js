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
import { Float, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { MonitoredServiceObject } from '../services/services.model.js';
import { MonitoringLatestResultLoader } from './monitoring-latest-result.loader.js';
import { MonitoringUptime24hLoader } from './monitoring-uptime24h.loader.js';
import { MonitoringUptime7dLoader } from './monitoring-uptime7d.loader.js';
import { MonitoringResultObject, toMonitoringResultObject } from './monitoring.model.js';
let MonitoredServiceResolver = class MonitoredServiceResolver {
    latestResultLoader;
    uptime24hLoader;
    uptime7dLoader;
    constructor(latestResultLoader, uptime24hLoader, uptime7dLoader) {
        this.latestResultLoader = latestResultLoader;
        this.uptime24hLoader = uptime24hLoader;
        this.uptime7dLoader = uptime7dLoader;
    }
    async latestResult(service) {
        const entity = await this.latestResultLoader.load(service.id);
        return entity ? toMonitoringResultObject(entity) : null;
    }
    uptime24h(service) {
        return this.uptime24hLoader.load(service.id);
    }
    uptime7d(service) {
        return this.uptime7dLoader.load(service.id);
    }
};
__decorate([
    ResolveField(() => MonitoringResultObject, {
        nullable: true,
        description: 'Most recent probe result for this service',
    }),
    __param(0, Parent()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MonitoredServiceObject]),
    __metadata("design:returntype", Promise)
], MonitoredServiceResolver.prototype, "latestResult", null);
__decorate([
    ResolveField(() => Float, {
        nullable: true,
        description: 'Uptime percentage over the rolling last 24 hours',
    }),
    __param(0, Parent()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MonitoredServiceObject]),
    __metadata("design:returntype", Promise)
], MonitoredServiceResolver.prototype, "uptime24h", null);
__decorate([
    ResolveField(() => Float, {
        nullable: true,
        description: 'Uptime percentage over the rolling last 7 days',
    }),
    __param(0, Parent()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [MonitoredServiceObject]),
    __metadata("design:returntype", Promise)
], MonitoredServiceResolver.prototype, "uptime7d", null);
MonitoredServiceResolver = __decorate([
    Resolver(() => MonitoredServiceObject),
    __metadata("design:paramtypes", [MonitoringLatestResultLoader,
        MonitoringUptime24hLoader,
        MonitoringUptime7dLoader])
], MonitoredServiceResolver);
export { MonitoredServiceResolver };
//# sourceMappingURL=monitored-service.resolver.js.map