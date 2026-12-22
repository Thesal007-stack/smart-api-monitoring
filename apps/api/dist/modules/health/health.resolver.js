var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Query, Resolver } from '@nestjs/graphql';
import { Health } from './health.model.js';
let HealthResolver = class HealthResolver {
    health() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
        };
    }
};
__decorate([
    Query(() => Health, { description: 'API liveness check' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Health)
], HealthResolver.prototype, "health", null);
HealthResolver = __decorate([
    Resolver()
], HealthResolver);
export { HealthResolver };
//# sourceMappingURL=health.resolver.js.map