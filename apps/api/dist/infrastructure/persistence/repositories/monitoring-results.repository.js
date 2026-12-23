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
import { sanitizeProbeErrorMessage } from '../../../shared/redact-secrets.js';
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
            errorMessage: sanitizeProbeErrorMessage(outcome.errorMessage),
        }));
    }
    findLatestByServiceId(serviceId) {
        return this.repo.findOne({
            where: { service: { id: serviceId } },
            order: { checkedAt: 'DESC' },
        });
    }
    findRecentByServiceId(serviceId, limit) {
        if (limit < 1) {
            return Promise.resolve([]);
        }
        return this.repo.find({
            where: { service: { id: serviceId } },
            order: { checkedAt: 'DESC', id: 'DESC' },
            take: limit,
        });
    }
    async findLatestByServiceIds(serviceIds) {
        if (serviceIds.length === 0) {
            return new Map();
        }
        const rows = await this.repo
            .createQueryBuilder('mr')
            .innerJoinAndSelect('mr.service', 'service')
            .where('service.id IN (:...serviceIds)', { serviceIds })
            .distinctOn(['service.id'])
            .orderBy('service.id')
            .addOrderBy('mr.checkedAt', 'DESC')
            .getMany();
        return new Map(rows.map((row) => [row.service.id, row]));
    }
    async countChecksInWindow(serviceId, since) {
        const row = await this.repo
            .createQueryBuilder('mr')
            .innerJoin('mr.service', 'service')
            .where('service.id = :serviceId', { serviceId })
            .andWhere('mr.checkedAt >= :since', { since })
            .select('COUNT(*)', 'total')
            .addSelect('SUM(CASE WHEN mr.success = true THEN 1 ELSE 0 END)', 'successful')
            .getRawOne();
        return {
            total: Number(row?.total ?? 0),
            successful: Number(row?.successful ?? 0),
        };
    }
    async countChecksInWindowByServiceIds(serviceIds, since) {
        if (serviceIds.length === 0) {
            return new Map();
        }
        const rows = await this.repo
            .createQueryBuilder('mr')
            .innerJoin('mr.service', 'service')
            .where('service.id IN (:...serviceIds)', { serviceIds })
            .andWhere('mr.checkedAt >= :since', { since })
            .select('service.id', 'serviceId')
            .addSelect('COUNT(*)', 'total')
            .addSelect('SUM(CASE WHEN mr.success = true THEN 1 ELSE 0 END)', 'successful')
            .groupBy('service.id')
            .getRawMany();
        return new Map(rows.map((row) => [
            row.serviceId,
            { total: Number(row.total), successful: Number(row.successful ?? 0) },
        ]));
    }
    async findSuccessfulResponseTimesInWindow(serviceId, since) {
        const rows = await this.repo
            .createQueryBuilder('mr')
            .innerJoin('mr.service', 'service')
            .where('service.id = :serviceId', { serviceId })
            .andWhere('mr.checkedAt >= :since', { since })
            .andWhere('mr.success = :success', { success: true })
            .select('mr.responseTimeMs', 'responseTimeMs')
            .orderBy('mr.responseTimeMs', 'ASC')
            .getRawMany();
        return rows.map((row) => Number(row.responseTimeMs));
    }
    async findHistoryPage(serviceId, limit, after) {
        const qb = this.repo
            .createQueryBuilder('mr')
            .innerJoin('mr.service', 'service')
            .where('service.id = :serviceId', { serviceId });
        if (after) {
            qb.andWhere('(mr.checkedAt < :checkedAt OR (mr.checkedAt = :checkedAt AND mr.id < :id))', { checkedAt: after.checkedAt, id: after.id });
        }
        const rows = await qb
            .orderBy('mr.checkedAt', 'DESC')
            .addOrderBy('mr.id', 'DESC')
            .take(limit + 1)
            .getMany();
        const hasNextPage = rows.length > limit;
        const items = hasNextPage ? rows.slice(0, limit) : rows;
        return { items, hasNextPage };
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