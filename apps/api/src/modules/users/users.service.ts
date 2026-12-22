import { ConflictException, Injectable } from '@nestjs/common';
import type { RegisterInput } from '@acme/contracts';
import * as bcrypt from 'bcrypt';
import { User } from '../../domain/entities/user.entity.js';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { UsersRepository } from '../../infrastructure/persistence/repositories/users.repository.js';
import { BaseService } from '../../shared/base.service.js';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService extends BaseService<User> {
  constructor(private readonly usersRepository: UsersRepository) {
    super(usersRepository.repository);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async ensureEmailNotRegistered(email: string): Promise<void> {
    if (await this.findByEmail(email)) {
      throw new ConflictException('Email already registered');
    }
  }

  /** Public sign-up always creates a `USER` (no role escalation via GraphQL). */
  register(input: RegisterInput): Promise<User> {
    return this.registerWithRole(input, UserRole.USER);
  }

  /** Internal / seed use only — not exposed on GraphQL. */
  async registerWithRole(input: RegisterInput, role: UserRole): Promise<User> {
    await this.ensureEmailNotRegistered(input.email);
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const email = input.email.trim().toLowerCase();
    return this.create({ email, passwordHash, role });
  }
  
  /** Verify password against stored hash. */
  verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  /** Dev seeds — reset password hash without GraphQL. */
  async setPassword(userId: string, password: string): Promise<void> {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await this.update(userId, { passwordHash });
  }

  async setRole(userId: string, role: UserRole): Promise<void> {
    await this.update(userId, { role });
  }
}