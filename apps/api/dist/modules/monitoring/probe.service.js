var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { GraphqlProbeService } from './graphql-probe.service.js';
import { RestProbeService } from './rest-probe.service.js';
let ProbeService = class ProbeService {
    restProbe;
    graphqlProbe;
    constructor(restProbe, graphqlProbe) {
        this.restProbe = restProbe;
        this.graphqlProbe = graphqlProbe;
    }
    probe(service) {
        if (service.type === ServiceType.GRAPHQL) {
            return this.graphqlProbe.probe(service);
        }
        return this.restProbe.probe(service);
    }
};
ProbeService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [RestProbeService,
        GraphqlProbeService])
], ProbeService);
export { ProbeService };
//# sourceMappingURL=probe.service.js.map