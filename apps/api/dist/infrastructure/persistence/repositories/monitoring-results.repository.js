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
import { MonitoringResult } from '../../../domain/entities/monitoring-result.entity.js';
let MonitoringResultsRepository = class MonitoringResultsRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    get repository() {
        return this.repo;
    }
    recordCheck(service, outcome, checkedAt = new Date()) {
        return this.repo.save(this.repo.create({
            service: { id: service.id },
            checkedAt,
            success: outcome.success,
            statusCode: outcome.statusCode,
            responseTimeMs: outcome.responseTimeMs,
            errorMessage: outcome.errorMessage,
        }));
    }
    async findLatestCheckedAtByServiceIds(serviceIds) {
        if (serviceIds.length === 0) {
            return new Map();
        }
        const rows = await this.repo
            .createQueryBuilder('mr')
            .select('service.id', 'serviceId')
            .addSelect('MAX(mr.checkedAt)', 'lastCheckedAt')
            .innerJoin('mr.service', 'service')
            .where('service.id IN (:...serviceIds)', { serviceIds })
            .groupBy('service.id')
            .getRawMany();
        return new Map(rows.map((row) => [row.serviceId, new Date(row.lastCheckedAt)]));
    }
};
MonitoringResultsRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(MonitoringResult)),
    __metadata("design:paramtypes", [Repository])
], MonitoringResultsRepository);
export { MonitoringResultsRepository };
//# sourceMappingURL=monitoring-results.repository.js.map