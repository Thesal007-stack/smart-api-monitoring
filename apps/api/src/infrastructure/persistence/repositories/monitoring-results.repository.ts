import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MonitoringResult } from '../../../domain/entities/monitoring-result.entity.js';
import type { MonitoredService } from '../../../domain/entities/service.entity.js';
import type { ProbeOutcome } from '../../../shared/probe-outcome.js';
import { sanitizeProbeErrorMessage } from '../../../shared/redact-secrets.js';
import type { MonitoringResultsCursor } from '../../../shared/monitoring-results-cursor.js';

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
        errorMessage: sanitizeProbeErrorMessage(outcome.errorMessage),
      }),
    );
  }

  findLatestByServiceId(serviceId: string): Promise<MonitoringResult | null> {
    return this.repo.findOne({
      where: { service: { id: serviceId } },
      order: { checkedAt: 'DESC' },
    });
  }

  /** Newest-first probe rows for alert streak evaluation. */
  findRecentByServiceId(serviceId: string, limit: number): Promise<MonitoringResult[]> {
    if (limit < 1) {
      return Promise.resolve([]);
    }
    return this.repo.find({
      where: { service: { id: serviceId } },
      order: { checkedAt: 'DESC', id: 'DESC' },
      take: limit,
    });
  }

  async findLatestByServiceIds(serviceIds: string[]): Promise<Map<string, MonitoringResult>> {
    if (serviceIds.length === 0) {
      return new Map();
    }

    const rows = await this.repo
      .createQueryBuilder('mr')
      .innerJoinAndSelect('mr.service', 'service')
      .where('service.id IN (:...serviceIds)', { serviceIds })
      .distinctOn(['service.id'])
      .orderBy('service.id')
      .addOrderBy('mr.checkedAt', 'DESC')
      .getMany();

    return new Map(rows.map((row) => [row.service.id, row] as const));
  }

  async countChecksInWindow(
    serviceId: string,
    since: Date,
  ): Promise<{ total: number; successful: number }> {
    const row = await this.repo
      .createQueryBuilder('mr')
      .innerJoin('mr.service', 'service')
      .where('service.id = :serviceId', { serviceId })
      .andWhere('mr.checkedAt >= :since', { since })
      .select('COUNT(*)', 'total')
      .addSelect('SUM(CASE WHEN mr.success = true THEN 1 ELSE 0 END)', 'successful')
      .getRawOne<{ total: string; successful: string | null }>();

    return {
      total: Number(row?.total ?? 0),
      successful: Number(row?.successful ?? 0),
    };
  }

  async countChecksInWindowByServiceIds(
    serviceIds: string[],
    since: Date,
  ): Promise<Map<string, { total: number; successful: number }>> {
    if (serviceIds.length === 0) {
      return new Map();
    }

    const rows = await this.repo
      .createQueryBuilder('mr')
      .innerJoin('mr.service', 'service')
      .where('service.id IN (:...serviceIds)', { serviceIds })
      .andWhere('mr.checkedAt >= :since', { since })
      .select('service.id', 'serviceId')
      .addSelect('COUNT(*)', 'total')
      .addSelect('SUM(CASE WHEN mr.success = true THEN 1 ELSE 0 END)', 'successful')
      .groupBy('service.id')
      .getRawMany<{ serviceId: string; total: string; successful: string | null }>();

    return new Map(
      rows.map((row) => [
        row.serviceId,
        { total: Number(row.total), successful: Number(row.successful ?? 0) },
      ] as const),
    );
  }

  async findSuccessfulResponseTimesInWindow(serviceId: string, since: Date): Promise<number[]> {
    const rows = await this.repo
      .createQueryBuilder('mr')
      .innerJoin('mr.service', 'service')
      .where('service.id = :serviceId', { serviceId })
      .andWhere('mr.checkedAt >= :since', { since })
      .andWhere('mr.success = :success', { success: true })
      .select('mr.responseTimeMs', 'responseTimeMs')
      .orderBy('mr.responseTimeMs', 'ASC')
      .getRawMany<{ responseTimeMs: string }>();

    return rows.map((row) => Number(row.responseTimeMs));
  }

  async findHistoryPage(
    serviceId: string,
    limit: number,
    after: MonitoringResultsCursor | null,
  ): Promise<{ items: MonitoringResult[]; hasNextPage: boolean }> {
    const qb = this.repo
      .createQueryBuilder('mr')
      .innerJoin('mr.service', 'service')
      .where('service.id = :serviceId', { serviceId });

    if (after) {
      qb.andWhere(
        '(mr.checkedAt < :checkedAt OR (mr.checkedAt = :checkedAt AND mr.id < :id))',
        { checkedAt: after.checkedAt, id: after.id },
      );
    }

    const rows = await qb
      .orderBy('mr.checkedAt', 'DESC')
      .addOrderBy('mr.id', 'DESC')
      .take(limit + 1)
      .getMany();

    const hasNextPage = rows.length > limit;
    const items = hasNextPage ? rows.slice(0, limit) : rows;
    return { items, hasNextPage };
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