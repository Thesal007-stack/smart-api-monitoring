var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import { StatsPeriod } from './stats-period.enum.js';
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
let MonitoringResultsPageObject = class MonitoringResultsPageObject {
    items;
    nextCursor;
};
__decorate([
    Field(() => [MonitoringResultObject]),
    __metadata("design:type", Array)
], MonitoringResultsPageObject.prototype, "items", void 0);
__decorate([
    Field(() => String, {
        nullable: true,
        description: 'Opaque cursor; pass as `cursor` to load the next page',
    }),
    __metadata("design:type", Object)
], MonitoringResultsPageObject.prototype, "nextCursor", void 0);
MonitoringResultsPageObject = __decorate([
    ObjectType('MonitoringResultsPage')
], MonitoringResultsPageObject);
export { MonitoringResultsPageObject };
let DashboardSummaryObject = class DashboardSummaryObject {
    totalServices;
    healthyCount;
    unhealthyCount;
};
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], DashboardSummaryObject.prototype, "totalServices", void 0);
__decorate([
    Field(() => Int, {
        description: 'Services whose latest probe succeeded',
    }),
    __metadata("design:type", Number)
], DashboardSummaryObject.prototype, "healthyCount", void 0);
__decorate([
    Field(() => Int, {
        description: 'Services whose latest probe failed',
    }),
    __metadata("design:type", Number)
], DashboardSummaryObject.prototype, "unhealthyCount", void 0);
DashboardSummaryObject = __decorate([
    ObjectType('DashboardSummary')
], DashboardSummaryObject);
export { DashboardSummaryObject };
let LatencyStatsObject = class LatencyStatsObject {
    period;
    sampleCount;
    averageMs;
    p95Ms;
    p99Ms;
};
__decorate([
    Field(() => StatsPeriod),
    __metadata("design:type", String)
], LatencyStatsObject.prototype, "period", void 0);
__decorate([
    Field(() => Int),
    __metadata("design:type", Number)
], LatencyStatsObject.prototype, "sampleCount", void 0);
__decorate([
    Field(() => Float, { nullable: true, description: 'Mean response time of successful checks' }),
    __metadata("design:type", Object)
], LatencyStatsObject.prototype, "averageMs", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Object)
], LatencyStatsObject.prototype, "p95Ms", void 0);
__decorate([
    Field(() => Int, { nullable: true }),
    __metadata("design:type", Object)
], LatencyStatsObject.prototype, "p99Ms", void 0);
LatencyStatsObject = __decorate([
    ObjectType('LatencyStats')
], LatencyStatsObject);
export { LatencyStatsObject };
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