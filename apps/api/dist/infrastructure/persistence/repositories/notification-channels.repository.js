var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationChannelType } from '../../../domain/entities/notification-channel-type.enum.js';
import { NotificationChannel } from '../../../domain/entities/notification-channel.entity.js';
let NotificationChannelsRepository = class NotificationChannelsRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    findEnabledTelegramByUserId(userId) {
        return this.repo.find({
            where: {
                user: { id: userId },
                type: NotificationChannelType.TELEGRAM,
                isEnabled: true,
            },
            order: { createdAt: 'ASC' },
        });
    }
};
NotificationChannelsRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(NotificationChannel)),
    __metadata("design:paramtypes", [Repository])
], NotificationChannelsRepository);
export { NotificationChannelsRepository };
//# sourceMappingURL=notification-channels.repository.js.map