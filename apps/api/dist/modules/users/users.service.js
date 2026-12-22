var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { UsersRepository } from '../../infrastructure/persistence/repositories/users.repository.js';
import { BaseService } from '../../shared/base.service.js';
const BCRYPT_ROUNDS = 12;
let UsersService = class UsersService extends BaseService {
    usersRepository;
    constructor(usersRepository) {
        super(usersRepository.repository);
        this.usersRepository = usersRepository;
    }
    findByEmail(email) {
        return this.usersRepository.findByEmail(email);
    }
    async ensureEmailNotRegistered(email) {
        if (await this.findByEmail(email)) {
            throw new ConflictException('Email already registered');
        }
    }
    register(input) {
        return this.registerWithRole(input, UserRole.USER);
    }
    async registerWithRole(input, role) {
        await this.ensureEmailNotRegistered(input.email);
        const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
        const email = input.email.trim().toLowerCase();
        return this.create({ email, passwordHash, role });
    }
    verifyPassword(user, password) {
        return bcrypt.compare(password, user.passwordHash);
    }
    async setPassword(userId, password) {
        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        await this.update(userId, { passwordHash });
    }
    async setRole(userId, role) {
        await this.update(userId, { role });
    }
};
UsersService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [UsersRepository])
], UsersService);
export { UsersService };
//# sourceMappingURL=users.service.js.map