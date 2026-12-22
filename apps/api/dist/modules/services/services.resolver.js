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
import { createServiceSchema, updateServiceSchema, } from '@acme/contracts';
import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { parseInput } from '../auth/parse-input.js';
import { CreateServiceInput, MonitoredServiceObject, UpdateServiceInput, graphQlInputToContractShape, toMonitoredServiceObject, } from './services.model.js';
import { ServicesService } from './services.service.js';
let ServicesResolver = class ServicesResolver {
    servicesService;
    constructor(servicesService) {
        this.servicesService = servicesService;
    }
    async services(user) {
        const entities = await this.servicesService.listForUser(user.id);
        return entities.map(toMonitoredServiceObject);
    }
    async service(user, id) {
        const entity = await this.servicesService.getForUser(id, user.id);
        return toMonitoredServiceObject(entity);
    }
    async createService(user, input) {
        const validated = parseInput(createServiceSchema, graphQlInputToContractShape(input));
        const entity = await this.servicesService.createForUser(user.id, validated);
        return toMonitoredServiceObject(entity);
    }
    async updateService(user, id, input) {
        const validated = parseInput(updateServiceSchema, graphQlInputToContractShape(input));
        const entity = await this.servicesService.updateForUser(id, user.id, validated);
        return toMonitoredServiceObject(entity);
    }
    async deleteService(user, id) {
        await this.servicesService.deleteForUser(id, user.id);
        return true;
    }
};
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => [MonitoredServiceObject], { description: "List the caller's monitored services" }),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User]),
    __metadata("design:returntype", Promise)
], ServicesResolver.prototype, "services", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Query(() => MonitoredServiceObject, { description: 'Single monitored service owned by the caller' }),
    __param(0, CurrentUser()),
    __param(1, Args('id', { type: () => ID })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String]),
    __metadata("design:returntype", Promise)
], ServicesResolver.prototype, "service", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Mutation(() => MonitoredServiceObject, { description: 'Register a monitored API endpoint' }),
    __param(0, CurrentUser()),
    __param(1, Args('input')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User,
        CreateServiceInput]),
    __metadata("design:returntype", Promise)
], ServicesResolver.prototype, "createService", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Mutation(() => MonitoredServiceObject, { description: 'Update monitored service configuration' }),
    __param(0, CurrentUser()),
    __param(1, Args('id', { type: () => ID })),
    __param(2, Args('input')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String, UpdateServiceInput]),
    __metadata("design:returntype", Promise)
], ServicesResolver.prototype, "updateService", null);
__decorate([
    UseGuards(GqlAuthGuard),
    Mutation(() => Boolean, { description: 'Remove a monitored service' }),
    __param(0, CurrentUser()),
    __param(1, Args('id', { type: () => ID })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [User, String]),
    __metadata("design:returntype", Promise)
], ServicesResolver.prototype, "deleteService", null);
ServicesResolver = __decorate([
    Resolver(() => MonitoredServiceObject),
    __metadata("design:paramtypes", [ServicesService])
], ServicesResolver);
export { ServicesResolver };
//# sourceMappingURL=services.resolver.js.map