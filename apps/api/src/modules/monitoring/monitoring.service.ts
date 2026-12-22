import { Injectable } from '@nestjs/common';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { ServicesService } from '../services/services.service.js';
import { isMonitoringCheckDue } from './monitoring-due.util.js';
import { ProbeService } from './probe.service.js';

/** Orchestrates checks and persistence (P4-T07). */
@Injectable()
export class MonitoringService {
  constructor(
    private readonly servicesService: ServicesService,
    private readonly probeService: ProbeService,
    private readonly monitoringResultsRepository: MonitoringResultsRepository,
  ) {}

  /** Run one check for a service and store a row in `monitoring_results`. */
  async runCheck(serviceId: string): Promise<MonitoringResult> {
    const service = await this.servicesService.getByIdForMonitoring(serviceId);
    const outcome = await this.probeService.probe(service);
    return this.monitoringResultsRepository.recordCheck(service, outcome);
  }

  /**
   * Run checks for all active services whose interval has elapsed since the last probe.
   * @returns Count of checks executed this tick.
   */
  async runDueChecks(now = new Date()): Promise<number> {
    const services = await this.servicesService.listActive();
    const lastCheckedByService =
      await this.monitoringResultsRepository.findLatestCheckedAtByServiceIds(
        services.map((service) => service.id),
      );

    let executed = 0;
    for (const service of services) {
      const lastCheckedAt = lastCheckedByService.get(service.id);
      if (!isMonitoringCheckDue(service.intervalSeconds, lastCheckedAt, now)) {
        continue;
      }
      await this.runCheck(service.id);
      executed += 1;
    }

    return executed;
  }
}