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
import { NotificationChannelType } from './notification-channel-type.enum.js';
import { User } from './user.entity.js';
let NotificationChannel = class NotificationChannel {
    id;
    user;
    label;
    type;
    chatId;
    botTokenEncrypted;
    isEnabled;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], NotificationChannel.prototype, "id", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", User)
], NotificationChannel.prototype, "user", void 0);
__decorate([
    Column({ type: 'varchar', nullable: true }),
    __metadata("design:type", Object)
], NotificationChannel.prototype, "label", void 0);
__decorate([
    Column({ type: 'enum', enum: NotificationChannelType }),
    __metadata("design:type", String)
], NotificationChannel.prototype, "type", void 0);
__decorate([
    Column({ type: 'varchar' }),
    __metadata("design:type", String)
], NotificationChannel.prototype, "chatId", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], NotificationChannel.prototype, "botTokenEncrypted", void 0);
__decorate([
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], NotificationChannel.prototype, "isEnabled", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], NotificationChannel.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], NotificationChannel.prototype, "updatedAt", void 0);
NotificationChannel = __decorate([
    Entity('notification_channels')
], NotificationChannel);
export { NotificationChannel };
//# sourceMappingURL=notification-channel.entity.js.map