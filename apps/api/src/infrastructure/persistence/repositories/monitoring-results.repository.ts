import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MonitoringResult } from '../../../domain/entities/monitoring-result.entity.js';
import type { MonitoredService } from '../../../domain/entities/service.entity.js';
import type { ProbeOutcome } from '../../../shared/probe-outcome.js';

@Injectable()
export class MonitoringResultsRepository {
  constructor(
    @InjectRepository(MonitoringResult)
    private readonly repo: Repository<MonitoringResult>,
  ) {}

  get repository(): Repository<MonitoringResult> {
    return this.repo;
  }

  recordCheck(
    service: MonitoredService,
    outcome: ProbeOutcome,
    checkedAt: Date = new Date(),
  ): Promise<MonitoringResult> {
    return this.repo.save(
      this.repo.create({
        service: { id: service.id },
        checkedAt,
        success: outcome.success,
        statusCode: outcome.statusCode,
        responseTimeMs: outcome.responseTimeMs,
        errorMessage: outcome.errorMessage,
      }),
    );
  }

  async findLatestCheckedAtByServiceIds(serviceIds: string[]): Promise<Map<string, Date>> {
    if (serviceIds.length === 0) {
      return new Map();
    }

    const rows = await this.repo
      .createQueryBuilder('mr')
      .select('service.id', 'serviceId')
      .addSelect('MAX(mr.checkedAt)', 'lastCheckedAt')
      .innerJoin('mr.service', 'service')
      .where('service.id IN (:...serviceIds)', { serviceIds })
      .groupBy('service.id')
      .getRawMany<{ serviceId: string; lastCheckedAt: string }>();

    return new Map(
      rows.map((row) => [row.serviceId, new Date(row.lastCheckedAt)] as const),
    );
  }
}