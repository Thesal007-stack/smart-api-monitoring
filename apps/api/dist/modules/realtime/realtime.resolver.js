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
import { Inject, UseGuards } from '@nestjs/common';
import { Args, GqlExecutionContext, ID, Resolver, Subscription } from '@nestjs/graphql';
import { IncidentObject } from '../alerts/alerts.model.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { INCIDENT_UPDATED_TRIGGER, PUB_SUB, SERVICE_STATUS_UPDATED_TRIGGER, } from './realtime.constants.js';
import { ServiceStatusUpdateObject } from './realtime.model.js';
function currentUserIdFromFilterContext(context) {
    const gqlContext = GqlExecutionContext.create(context);
    const { req } = gqlContext.getContext();
    return req.user?.id;
}
let RealtimeResolver = class RealtimeResolver {
    pubSub;
    constructor(pubSub) {
        this.pubSub = pubSub;
    }
    serviceStatusUpdated(_serviceId) {
        return this.pubSub.asyncIterableIterator(SERVICE_STATUS_UPDATED_TRIGGER);
    }
    incidentUpdated() {
        return this.pubSub.asyncIterableIterator(INCIDENT_UPDATED_TRIGGER);
    }
};
__decorate([
    UseGuards(GqlAuthGuard),
    Subscription(() => ServiceStatusUpdateObject, {
        name: 'serviceStatusUpdated',
        filter: (payload, variables, context) => {
            const userId = currentUserIdFromFilterContext(context);
            if (!userId || payload.ownerUserId !== userId) {
                return false;
            }
            if (variables.serviceId && payload.serviceStatusUpdated.serviceId !== variables.serviceId) {
                return false;
            }
            return true;
        },
        resolve: (payload) => payload.serviceStatusUpdated,
    }),
    __param(0, Args('serviceId', { type: () => ID, nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], RealtimeResolver.prototype, "serviceStatusUpdated", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Subscription(() => IncidentObject, {
        name: 'incidentUpdated',
        filter: (payload, _variables, context) => {
            const userId = currentUserIdFromFilterContext(context);
            return Boolean(userId && payload.ownerUserId === userId);
        },
        resolve: (payload) => payload.incidentUpdated,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RealtimeResolver.prototype, "incidentUpdated", null);
RealtimeResolver = __decorate([
    Resolver(),
    __param(0, Inject(PUB_SUB)),
    __metadata("design:paramtypes", [Function])
], RealtimeResolver);
export { RealtimeResolver };
//# sourceMappingURL=realtime.resolver.js.map