var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { Incident } from './incident.entity.js';
import { NotificationChannel } from './notification-channel.entity.js';
import { NotificationLogStatus } from './notification-log-status.enum.js';
let NotificationLog = class NotificationLog {
    id;
    channel;
    incident;
    status;
    externalMessageId;
    errorMessage;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], NotificationLog.prototype, "id", void 0);
__decorate([
    ManyToOne(() => NotificationChannel, { onDelete: 'CASCADE', nullable: false }),
    JoinColumn({ name: 'channel_id' }),
    __metadata("design:type", NotificationChannel)
], NotificationLog.prototype, "channel", void 0);
__decorate([
    ManyToOne(() => Incident, { onDelete: 'SET NULL', nullable: true }),
    JoinColumn({ name: 'incident_id' }),
    __metadata("design:type", Object)
], NotificationLog.prototype, "incident", void 0);
__decorate([
    Column({ type: 'enum', enum: NotificationLogStatus }),
    __metadata("design:type", String)
], NotificationLog.prototype, "status", void 0);
__decorate([
    Column({ type: 'varchar', nullable: true }),
    __metadata("design:type", Object)
], NotificationLog.prototype, "externalMessageId", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], NotificationLog.prototype, "errorMessage", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], NotificationLog.prototype, "createdAt", void 0);
NotificationLog = __decorate([
    Entity('notification_logs')
], NotificationLog);
export { NotificationLog };
//# sourceMappingURL=notification-log.entity.js.map