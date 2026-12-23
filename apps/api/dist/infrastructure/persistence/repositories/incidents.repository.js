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
import { IncidentStatus } from '../../../domain/entities/incident-status.enum.js';
import { Incident } from '../../../domain/entities/incident.entity.js';
let IncidentsRepository = class IncidentsRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    findById(incidentId) {
        return this.repo.findOne({ where: { id: incidentId } });
    }
    findByIdWithService(incidentId) {
        return this.repo.findOne({
            where: { id: incidentId },
            relations: { service: { user: true } },
        });
    }
    findByIdForUser(incidentId, userId) {
        return this.repo.findOne({
            where: {
                id: incidentId,
                service: { user: { id: userId } },
            },
            relations: { service: true },
        });
    }
    findOpenByServiceId(serviceId) {
        return this.repo.findOne({
            where: {
                service: { id: serviceId },
                status: IncidentStatus.OPEN,
            },
            order: { startedAt: 'DESC' },
        });
    }
    findOpenByUserId(userId, limit = 100) {
        return this.findForUser(userId, { status: IncidentStatus.OPEN, limit });
    }
    findForUser(userId, options) {
        return this.repo.find({
            where: {
                ...(options.status ? { status: options.status } : {}),
                service: { user: { id: userId } },
            },
            relations: { service: true },
            order: { startedAt: 'DESC' },
            take: options.limit,
        });
    }
    openIncident(serviceId, startedAt, lastErrorMessage) {
        return this.repo.save(this.repo.create({
            service: { id: serviceId },
            status: IncidentStatus.OPEN,
            startedAt,
            resolvedAt: null,
            lastNotifiedAt: null,
            lastErrorMessage,
        }));
    }
    async resolveIncident(incidentId, resolvedAt) {
        await this.repo.update(incidentId, {
            status: IncidentStatus.RESOLVED,
            resolvedAt,
        });
        const incident = await this.repo.findOne({ where: { id: incidentId } });
        if (!incident) {
            throw new Error(`Incident ${incidentId} not found after resolve`);
        }
        return incident;
    }
    async updateOpenIncidentError(incidentId, lastErrorMessage) {
        await this.repo.update(incidentId, { lastErrorMessage });
    }
    async markLastNotified(incidentId, notifiedAt) {
        await this.repo.update(incidentId, { lastNotifiedAt: notifiedAt });
    }
};
IncidentsRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(Incident)),
    __metadata("design:paramtypes", [Repository])
], IncidentsRepository);
export { IncidentsRepository };
//# sourceMappingURL=incidents.repository.js.map