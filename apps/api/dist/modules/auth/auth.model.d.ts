import { UserObject } from '../users/users.model.js';
import type { AuthResult } from './auth.service.js';
export declare class AuthPayload {
    accessToken: string;
    user: UserObject;
}
export declare function toAuthPayload({ accessToken, user }: AuthResult): AuthPayload;
