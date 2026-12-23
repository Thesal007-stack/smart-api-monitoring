import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { computeUptimePercent } from '../../shared/monitoring-stats.js';

const UPTIME_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable({ scope: Scope.REQUEST })
export class MonitoringUptime7dLoader {
  private readonly windowStart: Date;
  private readonly loader: DataLoader<string, number | null>;

  constructor(private readonly resultsRepository: MonitoringResultsRepository) {
    this.windowStart = new Date(Date.now() - UPTIME_WINDOW_MS);
    this.loader = new DataLoader(async (serviceIds: readonly string[]) => {
      const countsByService = await this.resultsRepository.countChecksInWindowByServiceIds(
        [...serviceIds],
        this.windowStart,
      );
      return serviceIds.map((id) => {
        const counts = countsByService.get(id) ?? { total: 0, successful: 0 };
        return computeUptimePercent(counts.successful, counts.total);
      });
    });
  }

  load(serviceId: string): Promise<number | null> {
    return this.loader.load(serviceId);
  }
}