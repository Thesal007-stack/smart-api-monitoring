import type { LoginInput, RegisterInput } from '@acme/contracts';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../domain/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';

export interface AuthResult {
  accessToken: string;
  user: User;
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: User['role'];
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const user = await this.usersService.register(input);
    return { user, accessToken: this.signAccessToken(user) };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.usersService.findByEmail(input.email);
    if (!user || !(await this.usersService.verifyPassword(user, input.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return { user, accessToken: this.signAccessToken(user) };
  }

  signAccessToken(user: User): string {
    const payload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }
}