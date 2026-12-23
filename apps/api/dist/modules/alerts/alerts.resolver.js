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
import { upsertAlertRuleSchema } from '@acme/contracts';
import { UseGuards } from '@nestjs/common';
import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { parseInput } from '../auth/parse-input.js';
import { AlertRuleObject, IncidentObject, UpsertAlertRuleInput, toAlertRuleObject, toIncidentObject, } from './alerts.model.js';
import { AlertRulesService } from './alert-rules.service.js';
import { IncidentStatus } from './incident-status.enum.js';
import { IncidentsService } from './incidents.service.js';
let AlertsResolver = class AlertsResolver {
    incidentsService;
    alertRulesService;
    constructor(incidentsService, alertRulesService) {
        this.incidentsService = incidentsService;
        this.alertRulesService = alertRulesService;
    }
    async incidents(user, status, limit) {
        const rows = await this.incidentsService.listForUser(user.id, { status, limit });
        return rows.map(toIncidentObject);
    }
    async incident(user, id) {
        const entity = await this.incidentsService.getByIdForUser(id, user.id);
        return toIncidentObject(entity);
    }
    async alertRule(user, serviceId) {
        const entity = await this.alertRulesService.getForService(serviceId, user.id);
        if (!entity) {
            return null;
        }
        return toAlertRuleObject(entity, serviceId);
    }
    async upsertAlertRule(user, serviceId, input) {
        const validated = parseInput(upsertAlertRuleSchema, {
            consecutiveFailuresThreshold: input.consecutiveFailuresThreshold,
            consecutiveSuccessesToResolve: input.consecutiveSuccessesToResolve,
            latencyThresholdMs: input.latencyThresholdMs,
            isEnabled: input.isEnabled,
        });
        const entity = await this.alertRulesService.upsertForService(serviceId, user.id, validated);
        return toAlertRuleObject(entity, serviceId);
    }
};
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => [IncidentObject], {
        description: 'Incidents for services you own (newest first)',
    }),
    __param(0, CurrentUser()),
    __param(1, Args('status', { type: () => IncidentStatus, nullable: true })),
    __param(2, Args('limit', { type: () => Int, nullable: true, defaultValue: 50 })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String, Number]),
    __metadata("design:returntype", Promise)
], AlertsResolver.prototype, "incidents", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => IncidentObject, { description: 'Single incident you own' }),
    __param(0, CurrentUser()),
    __param(1, Args('id', { type: () => ID })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String]),
    __metadata("design:returntype", Promise)
], AlertsResolver.prototype, "incident", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => AlertRuleObject, {
        nullable: true,
        description: 'Per-service alert thresholds; null uses built-in defaults until configured',
    }),
    __param(0, CurrentUser()),
    __param(1, Args('serviceId', { type: () => ID })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String]),
    __metadata("design:returntype", Promise)
], AlertsResolver.prototype, "alertRule", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Mutation(() => AlertRuleObject, {
        description: 'Create or update alert thresholds for a service you own',
    }),
    __param(0, CurrentUser()),
    __param(1, Args('serviceId', { type: () => ID })),
    __param(2, Args('input')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String, UpsertAlertRuleInput]),
    __metadata("design:returntype", Promise)
], AlertsResolver.prototype, "upsertAlertRule", null);
AlertsResolver = __decorate([
    Resolver(),
    __metadata("design:paramtypes", [IncidentsService,
        AlertRulesService])
], AlertsResolver);
export { AlertsResolver };
//# sourceMappingURL=alerts.resolver.js.map