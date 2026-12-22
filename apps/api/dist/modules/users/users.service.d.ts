import type { RegisterInput } from '@acme/contracts';
import { User } from '../../domain/entities/user.entity.js';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { UsersRepository } from '../../infrastructure/persistence/repositories/users.repository.js';
import { BaseService } from '../../shared/base.service.js';
export declare class UsersService extends BaseService<User> {
    private readonly usersRepository;
    constructor(usersRepository: UsersRepository);
    findByEmail(email: string): Promise<User | null>;
    ensureEmailNotRegistered(email: string): Promise<void>;
    register(input: RegisterInput): Promise<User>;
    registerWithRole(input: RegisterInput, role: UserRole): Promise<User>;
    verifyPassword(user: User, password: string): Promise<boolean>;
    setPassword(userId: string, password: string): Promise<void>;
    setRole(userId: string, role: UserRole): Promise<void>;
}
