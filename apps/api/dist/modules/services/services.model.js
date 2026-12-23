var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException } from '@nestjs/common';
import { Field, Float, ID, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { MonitoringResultObject } from '../monitoring/monitoring.model.js';
registerEnumType(ServiceType, { name: 'ServiceType' });
let MonitoredServiceObject = class MonitoredServiceObject {
    id;
    name;
    type;
    url;
    method;
    headersJson;
    body;
    graphqlQuery;
    intervalSeconds;
    timeoutMs;
    isActive;
    latestResult;
    uptime24h;
    uptime7d;
};
__decorate([
    Field(() => ID),
    __metadata("design:type", String)
], MonitoredServiceObject.prototype, "id", void 0);
__decorate([
    Field(),
    __metadata("design:type", String)
], MonitoredServiceObject.prototype, "name", void 0);
__decorate([
    Field(() => ServiceType),
    __metadata("design:type", String)
], MonitoredServiceObject.prototype, "type", void 0);
__decorate([
    Field(),
    __metadata("design:type", String)
], MonitoredServiceObject.prototype, "url", void 0);
__decorate([
    Field(),
    __metadata("design:type", String)
], MonitoredServiceObject.prototype, "method", void 0);
__decorate([
    Field(() => String, {
        nullable: true,
        description: 'JSON object of request header names to values',
    }),
    __metadata("design:type", Object)
], MonitoredServiceObject.prototype, "headersJson", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], MonitoredServiceObject.prototype, "body", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], MonitoredServiceObject.prototype, "graphqlQuery", void 0);
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], MonitoredServiceObject.prototype, "intervalSeconds", void 0);
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], MonitoredServiceObject.prototype, "timeoutMs", void 0);
__decorate([
    Field(),
    __metadata("design:type", Boolean)
], MonitoredServiceObject.prototype, "isActive", void 0);
__decorate([
    Field(() => MonitoringResultObject, {
        nullable: true,
        description: 'Most recent health check result',
    }),
    __metadata("design:type", Object)
], MonitoredServiceObject.prototype, "latestResult", void 0);
__decorate([
    Field(() => Float, {
        nullable: true,
        description: 'Uptime percentage over the rolling last 24 hours',
    }),
    __metadata("design:type", Object)
], MonitoredServiceObject.prototype, "uptime24h", void 0);
__decorate([
    Field(() => Float, {
        nullable: true,
        description: 'Uptime percentage over the rolling last 7 days',
    }),
    __metadata("design:type", Object)
], MonitoredServiceObject.prototype, "uptime7d", void 0);
MonitoredServiceObject = __decorate([
    ObjectType('MonitoredService')
], MonitoredServiceObject);
export { MonitoredServiceObject };
let CreateServiceInput = class CreateServiceInput {
    name;
    type;
    url;
    method;
    headersJson;
    body;
    graphqlQuery;
    intervalSeconds;
    timeoutMs;
    isActive;
};
__decorate([
    Field(),
    __metadata("design:type", String)
], CreateServiceInput.prototype, "name", void 0);
__decorate([
    Field(() => ServiceType),
    __metadata("design:type", String)
], CreateServiceInput.prototype, "type", void 0);
__decorate([
    Field(),
    __metadata("design:type", String)
], CreateServiceInput.prototype, "url", void 0);
__decorate([
    Field({ nullable: true }),
    __metadata("design:type", String)
], CreateServiceInput.prototype, "method", void 0);
__decorate([
    Field(() => String, {
        nullable: true,
        description: 'JSON string map of header names to values',
    }),
    __metadata("design:type", Object)
], CreateServiceInput.prototype, "headersJson", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], CreateServiceInput.prototype, "body", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], CreateServiceInput.prototype, "graphqlQuery", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Number)
], CreateServiceInput.prototype, "intervalSeconds", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Number)
], CreateServiceInput.prototype, "timeoutMs", void 0);
__decorate([
    Field({ nullable: true }),
    __metadata("design:type", Boolean)
], CreateServiceInput.prototype, "isActive", void 0);
CreateServiceInput = __decorate([
    InputType()
], CreateServiceInput);
export { CreateServiceInput };
let UpdateServiceInput = class UpdateServiceInput {
    name;
    type;
    url;
    method;
    headersJson;
    body;
    graphqlQuery;
    intervalSeconds;
    timeoutMs;
    isActive;
};
__decorate([
    Field({ nullable: true }),
    __metadata("design:type", String)
], UpdateServiceInput.prototype, "name", void 0);
__decorate([
    Field(() => ServiceType, { nullable: true }),
    __metadata("design:type", String)
], UpdateServiceInput.prototype, "type", void 0);
__decorate([
    Field({ nullable: true }),
    __metadata("design:type", String)
], UpdateServiceInput.prototype, "url", void 0);
__decorate([
    Field({ nullable: true }),
    __metadata("design:type", String)
], UpdateServiceInput.prototype, "method", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], UpdateServiceInput.prototype, "headersJson", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], UpdateServiceInput.prototype, "body", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], UpdateServiceInput.prototype, "graphqlQuery", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Number)
], UpdateServiceInput.prototype, "intervalSeconds", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Number)
], UpdateServiceInput.prototype, "timeoutMs", void 0);
__decorate([
    Field({ nullable: true }),
    __metadata("design:type", Boolean)
], UpdateServiceInput.prototype, "isActive", void 0);
UpdateServiceInput = __decorate([
    InputType()
], UpdateServiceInput);
export { UpdateServiceInput };
export function toMonitoredServiceObject(entity) {
    return {
        id: entity.id,
        name: entity.name,
        type: entity.type,
        url: entity.url,
        method: entity.method,
        headersJson: entity.headers ? JSON.stringify(entity.headers) : null,
        body: entity.body,
        graphqlQuery: entity.graphqlQuery,
        intervalSeconds: entity.intervalSeconds,
        timeoutMs: entity.timeoutMs,
        isActive: entity.isActive,
    };
}
export function graphQlInputToContractShape(input) {
    const { headersJson, ...rest } = input;
    const out = { ...rest };
    if (headersJson !== undefined) {
        if (headersJson === null || headersJson.trim() === '') {
            out.headers = null;
        }
        else {
            try {
                const parsed = JSON.parse(headersJson);
                if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
                    throw new BadRequestException('headersJson must be a JSON object');
                }
                out.headers = parsed;
            }
            catch (error) {
                if (error instanceof BadRequestException) {
                    throw error;
                }
                throw new BadRequestException('headersJson must be valid JSON');
            }
        }
    }
    return out;
}
//# sourceMappingURL=services.model.js.map