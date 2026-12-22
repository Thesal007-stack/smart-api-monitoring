import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';

@Injectable({ scope: Scope.REQUEST })
export class MonitoringLatestResultLoader {
  private readonly loader: DataLoader<string, MonitoringResult | null>;

  constructor(private readonly resultsRepository: MonitoringResultsRepository) {
    this.loader = new DataLoader(async (serviceIds: readonly string[]) => {
      const latestById = await this.resultsRepository.findLatestByServiceIds([...serviceIds]);
      return serviceIds.map((id) => latestById.get(id) ?? null);
    });
  }

  load(serviceId: string): Promise<MonitoringResult | null> {
    return this.loader.load(serviceId);
  }
}