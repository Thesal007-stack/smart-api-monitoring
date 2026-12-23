var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { BaseService } from '../../shared/base.service.js';
let ServicesService = class ServicesService extends BaseService {
    servicesRepository;
    constructor(servicesRepository) {
        super(servicesRepository.repository);
        this.servicesRepository = servicesRepository;
    }
    listForUser(userId) {
        return this.servicesRepository.findAllByUserId(userId);
    }
    listActive() {
        return this.servicesRepository.findAllActive();
    }
    async getByIdForMonitoring(serviceId) {
        const service = await this.servicesRepository.findByIdWithOwner(serviceId);
        if (!service) {
            throw new NotFoundException(`Service ${serviceId} not found`);
        }
        return service;
    }
    getForUser(serviceId, userId) {
        return this.findOwnedOrFail(serviceId, userId);
    }
    createForUser(userId, input) {
        return this.create({
            user: { id: userId },
            name: input.name,
            type: input.type,
            url: input.url,
            method: input.method,
            headers: input.headers ?? null,
            body: input.body ?? null,
            graphqlQuery: input.graphqlQuery ?? null,
            intervalSeconds: input.intervalSeconds,
            timeoutMs: input.timeoutMs,
            isActive: input.isActive,
        });
    }
    async updateForUser(serviceId, userId, input) {
        await this.findOwnedOrFail(serviceId, userId);
        return this.update(serviceId, {
            ...(input.name !== undefined ? { name: input.name } : {}),
            ...(input.type !== undefined ? { type: input.type } : {}),
            ...(input.url !== undefined ? { url: input.url } : {}),
            ...(input.method !== undefined ? { method: input.method } : {}),
            ...(input.headers !== undefined ? { headers: input.headers ?? null } : {}),
            ...(input.body !== undefined ? { body: input.body ?? null } : {}),
            ...(input.graphqlQuery !== undefined
                ? { graphqlQuery: input.graphqlQuery ?? null }
                : {}),
            ...(input.intervalSeconds !== undefined
                ? { intervalSeconds: input.intervalSeconds }
                : {}),
            ...(input.timeoutMs !== undefined ? { timeoutMs: input.timeoutMs } : {}),
            ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        });
    }
    async deleteForUser(serviceId, userId) {
        await this.findOwnedOrFail(serviceId, userId);
        await this.remove(serviceId);
    }
    async findOwnedOrFail(serviceId, userId) {
        const service = await this.servicesRepository.findByIdAndUserId(serviceId, userId);
        if (!service) {
            throw new NotFoundException(`Service ${serviceId} not found`);
        }
        return service;
    }
};
ServicesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ServicesRepository])
], ServicesService);
export { ServicesService };
//# sourceMappingURL=services.service.js.map