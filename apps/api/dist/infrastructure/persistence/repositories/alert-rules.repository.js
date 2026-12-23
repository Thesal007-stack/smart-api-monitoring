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
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertRule } from '../../../domain/entities/alert-rule.entity.js';
let AlertRulesRepository = class AlertRulesRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    findByServiceId(serviceId) {
        return this.repo.findOne({
            where: { service: { id: serviceId } },
        });
    }
    async upsertForService(serviceId, data) {
        const existing = await this.findByServiceId(serviceId);
        if (existing) {
            await this.repo.update(existing.id, data);
            const updated = await this.findByServiceId(serviceId);
            if (!updated) {
                throw new Error(`Alert rule for service ${serviceId} missing after update`);
            }
            return updated;
        }
        return this.repo.save(this.repo.create({
            service: { id: serviceId },
            ...data,
        }));
    }
};
AlertRulesRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(AlertRule)),
    __metadata("design:paramtypes", [Repository])
], AlertRulesRepository);
export { AlertRulesRepository };
//# sourceMappingURL=alert-rules.repository.js.map