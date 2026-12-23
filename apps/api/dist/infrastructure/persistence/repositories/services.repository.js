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
import { MonitoredService } from '../../../domain/entities/service.entity.js';
let ServicesRepository = class ServicesRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    get repository() {
        return this.repo;
    }
    findAllByUserId(userId) {
        return this.repo.find({
            where: { user: { id: userId } },
            order: { createdAt: 'DESC' },
        });
    }
    findByIdAndUserId(id, userId) {
        return this.repo.findOne({
            where: { id, user: { id: userId } },
        });
    }
    findByIdWithOwner(id) {
        return this.repo.findOne({
            where: { id },
            relations: { user: true },
        });
    }
    findAllActive() {
        return this.repo.find({
            where: { isActive: true },
            order: { createdAt: 'ASC' },
        });
    }
};
ServicesRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(MonitoredService)),
    __metadata("design:paramtypes", [Repository])
], ServicesRepository);
export { ServicesRepository };
//# sourceMappingURL=services.repository.js.map