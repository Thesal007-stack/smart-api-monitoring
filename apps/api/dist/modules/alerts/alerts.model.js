var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IncidentStatus } from './incident-status.enum.js';
let AlertRuleObject = class AlertRuleObject {
    id;
    serviceId;
    consecutiveFailuresThreshold;
    consecutiveSuccessesToResolve;
    latencyThresholdMs;
    isEnabled;
};
__decorate([
    Field(() => ID),
    __metadata("design:type", String)
], AlertRuleObject.prototype, "id", void 0);
__decorate([
    Field(() => ID),
    __metadata("design:type", String)
], AlertRuleObject.prototype, "serviceId", void 0);
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], AlertRuleObject.prototype, "consecutiveFailuresThreshold", void 0);
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], AlertRuleObject.prototype, "consecutiveSuccessesToResolve", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Object)
], AlertRuleObject.prototype, "latencyThresholdMs", void 0);
__decorate([
    Field(),
    __metadata("design:type", Boolean)
], AlertRuleObject.prototype, "isEnabled", void 0);
AlertRuleObject = __decorate([
    ObjectType('AlertRule')
], AlertRuleObject);
export { AlertRuleObject };
let UpsertAlertRuleInput = class UpsertAlertRuleInput {
    consecutiveFailuresThreshold;
    consecutiveSuccessesToResolve;
    latencyThresholdMs;
    isEnabled;
};
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], UpsertAlertRuleInput.prototype, "consecutiveFailuresThreshold", void 0);
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], UpsertAlertRuleInput.prototype, "consecutiveSuccessesToResolve", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Object)
], UpsertAlertRuleInput.prototype, "latencyThresholdMs", void 0);
__decorate([
    Field(),
    __metadata("design:type", Boolean)
], UpsertAlertRuleInput.prototype, "isEnabled", void 0);
UpsertAlertRuleInput = __decorate([
    InputType()
], UpsertAlertRuleInput);
export { UpsertAlertRuleInput };
let IncidentObject = class IncidentObject {
    id;
    serviceId;
    serviceName;
    status;
    startedAt;
    resolvedAt;
    lastErrorMessage;
};
__decorate([
    Field(() => ID),
    __metadata("design:type", String)
], IncidentObject.prototype, "id", void 0);
__decorate([
    Field(() => ID),
    __metadata("design:type", String)
], IncidentObject.prototype, "serviceId", void 0);
__decorate([
    Field(() => String, { description: 'Monitored service display name' }),
    __metadata("design:type", String)
], IncidentObject.prototype, "serviceName", void 0);
__decorate([
    Field(() => IncidentStatus),
    __metadata("design:type", String)
], IncidentObject.prototype, "status", void 0);
__decorate([
    Field(() => String, { description: 'ISO-8601 when the incident started' }),
    __metadata("design:type", String)
], IncidentObject.prototype, "startedAt", void 0);
__decorate([
    Field(() => String, {
        nullable: true,
        description: 'ISO-8601 when the incident resolved',
    }),
    __metadata("design:type", Object)
], IncidentObject.prototype, "resolvedAt", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], IncidentObject.prototype, "lastErrorMessage", void 0);
IncidentObject = __decorate([
    ObjectType('Incident')
], IncidentObject);
export { IncidentObject };
export function toAlertRuleObject(entity, serviceId) {
    return {
        id: entity.id,
        serviceId,
        consecutiveFailuresThreshold: entity.consecutiveFailuresThreshold,
        consecutiveSuccessesToResolve: entity.consecutiveSuccessesToResolve,
        latencyThresholdMs: entity.latencyThresholdMs,
        isEnabled: entity.isEnabled,
    };
}
export function toIncidentObject(entity) {
    return {
        id: entity.id,
        serviceId: entity.service.id,
        serviceName: entity.service.name,
        status: entity.status,
        startedAt: entity.startedAt.toISOString(),
        resolvedAt: entity.resolvedAt?.toISOString() ?? null,
        lastErrorMessage: entity.lastErrorMessage,
    };
}
//# sourceMappingURL=alerts.model.js.map