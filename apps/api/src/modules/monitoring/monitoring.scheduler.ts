import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { redactSecretsInText } from '../../shared/redact-secrets.js';
import { MonitoringService } from './monitoring.service.js';

const DEFAULT_TICK_MS = 10_000;
const MIN_TICK_MS = 1_000;

export function resolveMonitoringTickMs(): number {
  const raw = process.env.MONITORING_TICK_MS;
  if (!raw) {
    return DEFAULT_TICK_MS;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < MIN_TICK_MS) {
    return DEFAULT_TICK_MS;
  }
  return parsed;
}

/** Loads due services and triggers checks on a fixed interval (P4-T08). */
@Injectable()
export class MonitoringScheduler {
  private readonly logger = new Logger(MonitoringScheduler.name);
  private tickInFlight = false;

  constructor(private readonly monitoringService: MonitoringService) {}

  @Interval(resolveMonitoringTickMs())
  async handleTick(): Promise<void> {
    if (this.tickInFlight) {
      this.logger.warn('Skipping monitoring tick: previous run still in progress');
      return;
    }

    this.tickInFlight = true;
    try {
      const executed = await this.monitoringService.runDueChecks();
      if (executed > 0) {
        this.logger.log(`Executed ${executed} monitoring check(s)`);
      }
    } catch (error) {
      const detail =
        error instanceof Error
          ? (error.stack ?? error.message ?? 'unknown error')
          : String(error);
      this.logger.error('Monitoring tick failed', redactSecretsInText(detail));
    } finally {
      this.tickInFlight = false;
    }
  }
}