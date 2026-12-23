var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { MonitoredService } from './service.entity.js';
let AlertRule = class AlertRule {
    id;
    service;
    consecutiveFailuresThreshold;
    consecutiveSuccessesToResolve;
    latencyThresholdMs;
    isEnabled;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], AlertRule.prototype, "id", void 0);
__decorate([
    OneToOne(() => MonitoredService, { onDelete: 'CASCADE', nullable: false }),
    JoinColumn({ name: 'service_id' }),
    __metadata("design:type", MonitoredService)
], AlertRule.prototype, "service", void 0);
__decorate([
    Column({ type: 'int', default: 3 }),
    __metadata("design:type", Number)
], AlertRule.prototype, "consecutiveFailuresThreshold", void 0);
__decorate([
    Column({ type: 'int', default: 2 }),
    __metadata("design:type", Number)
], AlertRule.prototype, "consecutiveSuccessesToResolve", void 0);
__decorate([
    Column({ type: 'int', nullable: true }),
    __metadata("design:type", Object)
], AlertRule.prototype, "latencyThresholdMs", void 0);
__decorate([
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], AlertRule.prototype, "isEnabled", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], AlertRule.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], AlertRule.prototype, "updatedAt", void 0);
AlertRule = __decorate([
    Entity('alert_rules')
], AlertRule);
export { AlertRule };
//# sourceMappingURL=alert-rule.entity.js.map