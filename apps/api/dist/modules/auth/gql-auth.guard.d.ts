import { ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '../../domain/entities/user.entity.js';
declare const GqlAuthGuard_base: import("@nestjs/passport").Type<import("@nestjs/passport").IAuthGuard>;
export declare class GqlAuthGuard extends GqlAuthGuard_base {
    getRequest(context: ExecutionContext): Request;
    handleRequest<TUser = User>(err: Error | undefined, user: TUser | false, _info: unknown, _context: ExecutionContext, _status?: unknown): TUser;
}
export {};
