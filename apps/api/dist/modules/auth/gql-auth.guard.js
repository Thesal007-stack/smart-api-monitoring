var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthGuard } from '@nestjs/passport';
let GqlAuthGuard = class GqlAuthGuard extends AuthGuard('jwt') {
    getRequest(context) {
        const gqlContext = GqlExecutionContext.create(context);
        return gqlContext.getContext().req;
    }
    handleRequest(err, user, _info, _context, _status) {
        if (err ?? !user) {
            throw err ?? new UnauthorizedException();
        }
        return user;
    }
};
GqlAuthGuard = __decorate([
    Injectable()
], GqlAuthGuard);
export { GqlAuthGuard };
//# sourceMappingURL=gql-auth.guard.js.map