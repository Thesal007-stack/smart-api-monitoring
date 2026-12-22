var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { MonitoredService } from './service.entity.js';
let MonitoringResult = class MonitoringResult {
    id;
    service;
    checkedAt;
    success;
    statusCode;
    responseTimeMs;
    errorMessage;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], MonitoringResult.prototype, "id", void 0);
__decorate([
    ManyToOne(() => MonitoredService, { onDelete: 'CASCADE', nullable: false }),
    JoinColumn({ name: 'service_id' }),
    __metadata("design:type", MonitoredService)
], MonitoringResult.prototype, "service", void 0);
__decorate([
    Column({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], MonitoringResult.prototype, "checkedAt", void 0);
__decorate([
    Column({ type: 'boolean' }),
    __metadata("design:type", Boolean)
], MonitoringResult.prototype, "success", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], MonitoringResult.prototype, "statusCode", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], MonitoringResult.prototype, "responseTimeMs", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], MonitoringResult.prototype, "errorMessage", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], MonitoringResult.prototype, "createdAt", void 0);
MonitoringResult = __decorate([
    Entity('monitoring_results'),
    Index('IDX_monitoring_results_service_checked_at', ['service', 'checkedAt'])
], MonitoringResult);
export { MonitoringResult };
//# sourceMappingURL=monitoring-result.entity.js.map