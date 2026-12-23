import { Injectable } from '@nestjs/common';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { MonitoringResultsRepository } from '../../infrastructure/persistence/repositories/monitoring-results.repository.js';
import { ServicesService } from '../services/services.service.js';
import { isMonitoringCheckDue } from './monitoring-due.util.js';
import {
  decodeMonitoringResultsCursor,
  encodeMonitoringResultsCursor,
} from '../../shared/monitoring-results-cursor.js';
import { computeLatencyStats, computeUptimePercent } from '../../shared/monitoring-stats.js';
import { AlertsService } from '../alerts/alerts.service.js';
import { RealtimePublisher } from '../realtime/realtime.publisher.js';
import { ProbeService } from './probe.service.js';
import { StatsPeriod, statsPeriodToDurationMs } from './stats-period.enum.js';

const DEFAULT_RESULTS_PAGE_SIZE = 20;
const MAX_RESULTS_PAGE_SIZE = 100;
const MS_PER_HOUR = 60 * 60 * 1000;
const UPTIME_24H_MS = 24 * MS_PER_HOUR;

/** Orchestrates checks and persistence (P4-T07). */
@Injectable()
export class MonitoringService {
  constructor(
    private readonly servicesService: ServicesService,
    private readonly probeService: ProbeService,
    private readonly monitoringResultsRepository: MonitoringResultsRepository,
    private readonly alertsService: AlertsService,
    private readonly realtimePublisher: RealtimePublisher,
  ) {}

  /** Run one check for a service and store a row in `monitoring_results`. */
  async runCheck(serviceId: string): Promise<MonitoringResult> {
    const service = await this.servicesService.getByIdForMonitoring(serviceId);
    const outcome = await this.probeService.probe(service);
    const result = await this.monitoringResultsRepository.recordCheck(service, outcome);
    await this.alertsService.evaluateAfterCheck(service.id, result);
    await this.realtimePublisher.publishServiceStatusUpdated(service.user.id, service.id, result);
    return result;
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

  /** Newest-first probe history with cursor pagination (P4-T11). */
  async listResults(
    serviceId: string,
    limit = DEFAULT_RESULTS_PAGE_SIZE,
    cursor: string | null = null,
  ): Promise<{ items: MonitoringResult[]; nextCursor: string | null }> {
    const pageSize = Math.min(Math.max(limit, 1), MAX_RESULTS_PAGE_SIZE);
    const after = cursor ? decodeMonitoringResultsCursor(cursor) : null;
    const { items, hasNextPage } = await this.monitoringResultsRepository.findHistoryPage(
      serviceId,
      pageSize,
      after,
    );

    const last = items.at(-1);
    const nextCursor =
      hasNextPage && last
        ? encodeMonitoringResultsCursor({ checkedAt: last.checkedAt, id: last.id })
        : null;

    return { items, nextCursor };
  }

  async getUptime24h(serviceId: string, now = new Date()): Promise<number | null> {
    const since = new Date(now.getTime() - UPTIME_24H_MS);
    const counts = await this.monitoringResultsRepository.countChecksInWindow(serviceId, since);
    return computeUptimePercent(counts.successful, counts.total);
  }

  async getDashboardSummaryForUser(userId: string) {
    const services = await this.servicesService.listForUser(userId);
    const latestByServiceId = await this.monitoringResultsRepository.findLatestByServiceIds(
      services.map((service) => service.id),
    );

    let healthyCount = 0;
    let unhealthyCount = 0;
    for (const service of services) {
      const latest = latestByServiceId.get(service.id);
      if (!latest) {
        continue;
      }
      if (latest.success) {
        healthyCount += 1;
      } else {
        unhealthyCount += 1;
      }
    }

    return {
      totalServices: services.length,
      healthyCount,
      unhealthyCount,
    };
  }

  async getLatencyStats(serviceId: string, period: StatsPeriod, now = new Date()) {
    const since = new Date(now.getTime() - statsPeriodToDurationMs(period));
    const responseTimesMs =
      await this.monitoringResultsRepository.findSuccessfulResponseTimesInWindow(
        serviceId,
        since,
      );
    return { period, ...computeLatencyStats(responseTimesMs) };
  }
}