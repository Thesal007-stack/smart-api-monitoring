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
import { loginInputSchema, registerInputSchema } from '@acme/contracts';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AuthPayload, toAuthPayload } from './auth.model.js';
import { AuthService } from './auth.service.js';
import { parseInput } from './parse-input.js';
let AuthResolver = class AuthResolver {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    async register(email, password) {
        const input = parseInput(registerInputSchema, { email, password });
        const result = await this.authService.register(input);
        return toAuthPayload(result);
    }
    async login(email, password) {
        const input = parseInput(loginInputSchema, { email, password });
        const result = await this.authService.login(input);
        return toAuthPayload(result);
    }
};
__decorate([
    Mutation(() => AuthPayload, { description: 'Create an account and receive an access token' }),
    __param(0, Args('email')),
    __param(1, Args('password')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AuthResolver.prototype, "register", null);
__decorate([
    Mutation(() => AuthPayload, { description: 'Verify credentials and receive an access token' }),
    __param(0, Args('email')),
    __param(1, Args('password')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AuthResolver.prototype, "login", null);
AuthResolver = __decorate([
    Resolver(),
    __metadata("design:paramtypes", [AuthService])
], AuthResolver);
export { AuthResolver };
//# sourceMappingURL=auth.resolver.js.map