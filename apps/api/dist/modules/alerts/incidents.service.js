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
import { IncidentStatus } from '../../domain/entities/incident-status.enum.js';
import { IncidentsRepository } from '../../infrastructure/persistence/repositories/incidents.repository.js';
let IncidentsService = class IncidentsService {
    incidentsRepository;
    constructor(incidentsRepository) {
        this.incidentsRepository = incidentsRepository;
    }
    findOpenForService(serviceId) {
        return this.incidentsRepository.findOpenByServiceId(serviceId);
    }
    listOpenForUser(userId) {
        return this.incidentsRepository.findOpenByUserId(userId);
    }
    listForUser(userId, options = {}) {
        const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
        return this.incidentsRepository.findForUser(userId, {
            status: options.status,
            limit,
        });
    }
    findByIdWithService(incidentId) {
        return this.incidentsRepository.findByIdWithService(incidentId);
    }
    async getByIdForUser(incidentId, userId) {
        const incident = await this.incidentsRepository.findByIdForUser(incidentId, userId);
        if (!incident?.service) {
            throw new NotFoundException(`Incident ${incidentId} not found`);
        }
        return incident;
    }
    async applyEvaluation(input) {
        const openIncident = await this.incidentsRepository.findOpenByServiceId(input.serviceId);
        if (!openIncident &&
            input.consecutiveFailures >= input.failuresThreshold) {
            const incident = await this.incidentsRepository.openIncident(input.serviceId, input.failureSample.checkedAt, input.failureSample.errorMessage);
            return { kind: 'opened', incident };
        }
        if (openIncident &&
            input.consecutiveSuccesses >= input.successesToResolve) {
            const incident = await this.incidentsRepository.resolveIncident(openIncident.id, input.successSample.checkedAt);
            return { kind: 'resolved', incident };
        }
        if (openIncident && input.latestCheckWasFailure) {
            await this.incidentsRepository.updateOpenIncidentError(openIncident.id, input.latestErrorMessage);
            const incident = await this.incidentsRepository.findById(openIncident.id);
            if (!incident || incident.status !== IncidentStatus.OPEN) {
                return { kind: 'none' };
            }
            return { kind: 'updated', incident };
        }
        return { kind: 'none' };
    }
};
IncidentsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [IncidentsRepository])
], IncidentsService);
export { IncidentsService };
//# sourceMappingURL=incidents.service.js.map