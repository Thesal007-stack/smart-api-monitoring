var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
let MonitoringResultObject = class MonitoringResultObject {
    id;
    checkedAt;
    success;
    statusCode;
    responseTimeMs;
    errorMessage;
};
__decorate([
    Field(() => ID),
    __metadata("design:type", String)
], MonitoringResultObject.prototype, "id", void 0);
__decorate([
    Field({ description: 'ISO-8601 timestamp when the probe ran' }),
    __metadata("design:type", String)
], MonitoringResultObject.prototype, "checkedAt", void 0);
__decorate([
    Field(),
    __metadata("design:type", Boolean)
], MonitoringResultObject.prototype, "success", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Object)
], MonitoringResultObject.prototype, "statusCode", void 0);
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], MonitoringResultObject.prototype, "responseTimeMs", void 0);
__decorate([
    Field(() => String, { nullable: true }),
    __metadata("design:type", Object)
], MonitoringResultObject.prototype, "errorMessage", void 0);
MonitoringResultObject = __decorate([
    ObjectType('MonitoringResult')
], MonitoringResultObject);
export { MonitoringResultObject };
export function toMonitoringResultObject(entity) {
    return {
        id: entity.id,
        checkedAt: entity.checkedAt.toISOString(),
        success: entity.success,
        statusCode: entity.statusCode,
        responseTimeMs: entity.responseTimeMs,
        errorMessage: entity.errorMessage,
    };
}
//# sourceMappingURL=monitoring.model.js.map