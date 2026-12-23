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
import { Inject, Injectable } from '@nestjs/common';
import { toMonitoringResultObject } from '../monitoring/monitoring.model.js';
import { INCIDENT_UPDATED_TRIGGER, PUB_SUB, SERVICE_STATUS_UPDATED_TRIGGER, } from './realtime.constants.js';
let RealtimePublisher = class RealtimePublisher {
    pubSub;
    constructor(pubSub) {
        this.pubSub = pubSub;
    }
    async publishServiceStatusUpdated(ownerUserId, serviceId, result) {
        await this.pubSub.publish(SERVICE_STATUS_UPDATED_TRIGGER, {
            serviceStatusUpdated: {
                serviceId,
                result: toMonitoringResultObject(result),
            },
            ownerUserId,
        });
    }
    async publishIncidentUpdated(ownerUserId, incident) {
        await this.pubSub.publish(INCIDENT_UPDATED_TRIGGER, {
            incidentUpdated: incident,
            ownerUserId,
        });
    }
};
RealtimePublisher = __decorate([
    Injectable(),
    __param(0, Inject(PUB_SUB)),
    __metadata("design:paramtypes", [Function])
], RealtimePublisher);
export { RealtimePublisher };
//# sourceMappingURL=realtime.publisher.js.map