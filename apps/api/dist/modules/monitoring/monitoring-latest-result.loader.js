var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
let MonitoringLatestResultLoader = class MonitoringLatestResultLoader {
    resultsRepository;
    loader;
    constructor(resultsRepository) {
        this.resultsRepository = resultsRepository;
        this.loader = new DataLoader(async (serviceIds) => {
            const latestById = await this.resultsRepository.findLatestByServiceIds([...serviceIds]);
            return serviceIds.map((id) => latestById.get(id) ?? null);
        });
    }
    load(serviceId) {
        return this.loader.load(serviceId);
    }
};
MonitoringLatestResultLoader = __decorate([
    Injectable({ scope: Scope.REQUEST }),
    __metadata("design:paramtypes", [MonitoringResultsRepository])
], MonitoringLatestResultLoader);
export { MonitoringLatestResultLoader };
//# sourceMappingURL=monitoring-latest-result.loader.js.map