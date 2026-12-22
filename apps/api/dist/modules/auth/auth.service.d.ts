import type { LoginInput, RegisterInput } from '@acme/contracts';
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
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    register(input: RegisterInput): Promise<AuthResult>;
    login(input: LoginInput): Promise<AuthResult>;
    signAccessToken(user: User): string;
}
