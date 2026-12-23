var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { serviceHeadersTransformer } from '../../shared/service-headers.transformer.js';
import { ServiceType } from './service-type.enum.js';
import { User } from './user.entity.js';
let MonitoredService = class MonitoredService {
    id;
    user;
    name;
    type;
    url;
    method;
    headers;
    body;
    graphqlQuery;
    intervalSeconds;
    timeoutMs;
    isActive;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], MonitoredService.prototype, "id", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], MonitoredService.prototype, "user", void 0);
__decorate([
    Column({ type: 'varchar' }),
    __metadata("design:type", String)
], MonitoredService.prototype, "name", void 0);
__decorate([
    Column({ type: 'enum', enum: ServiceType }),
    __metadata("design:type", String)
], MonitoredService.prototype, "type", void 0);
__decorate([
    Column({ type: 'varchar' }),
    __metadata("design:type", String)
], MonitoredService.prototype, "url", void 0);
__decorate([
    Column({ type: 'varchar', default: 'GET' }),
    __metadata("design:type", String)
], MonitoredService.prototype, "method", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true, transformer: serviceHeadersTransformer }),
    __metadata("design:type", Object)
], MonitoredService.prototype, "headers", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], MonitoredService.prototype, "body", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], MonitoredService.prototype, "graphqlQuery", void 0);
__decorate([
    Column({ type: 'int', default: 60 }),
    __metadata("design:type", Number)
], MonitoredService.prototype, "intervalSeconds", void 0);
__decorate([
    Column({ type: 'int', default: 10_000 }),
    __metadata("design:type", Number)
], MonitoredService.prototype, "timeoutMs", void 0);
__decorate([
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], MonitoredService.prototype, "isActive", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], MonitoredService.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], MonitoredService.prototype, "updatedAt", void 0);
MonitoredService = __decorate([
    Entity('services')
], MonitoredService);
export { MonitoredService };
//# sourceMappingURL=service.entity.js.map