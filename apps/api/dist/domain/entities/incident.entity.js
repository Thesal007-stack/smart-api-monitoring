var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { IncidentStatus } from './incident-status.enum.js';
import { MonitoredService } from './service.entity.js';
let Incident = class Incident {
    id;
    service;
    status;
    startedAt;
    resolvedAt;
    lastNotifiedAt;
    lastErrorMessage;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Incident.prototype, "id", void 0);
__decorate([
    ManyToOne(() => MonitoredService, { onDelete: 'CASCADE', nullable: false }),
    JoinColumn({ name: 'service_id' }),
    __metadata("design:type", MonitoredService)
], Incident.prototype, "service", void 0);
__decorate([
    Column({ type: 'enum', enum: IncidentStatus }),
    __metadata("design:type", String)
], Incident.prototype, "status", void 0);
__decorate([
    Column({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], Incident.prototype, "startedAt", void 0);
__decorate([
    Column({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], Incident.prototype, "resolvedAt", void 0);
__decorate([
    Column({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], Incident.prototype, "lastNotifiedAt", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Incident.prototype, "lastErrorMessage", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], Incident.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], Incident.prototype, "updatedAt", void 0);
Incident = __decorate([
    Entity('incidents'),
    Index('IDX_incidents_service_status', ['service', 'status'])
], Incident);
export { Incident };
//# sourceMappingURL=incident.entity.js.map