import { AuthPayload } from './auth.model.js';
import { AuthService } from './auth.service.js';
export declare class AuthResolver {
    private readonly authService;
    constructor(authService: AuthService);
    register(email: string, password: string): Promise<AuthPayload>;
    login(email: string, password: string): Promise<AuthPayload>;
}
