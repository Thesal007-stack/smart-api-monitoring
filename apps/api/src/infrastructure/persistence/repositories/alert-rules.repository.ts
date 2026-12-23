import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertRule } from '../../../domain/entities/alert-rule.entity.js';

@Injectable()
export class AlertRulesRepository {
  constructor(
    @InjectRepository(AlertRule)
    private readonly repo: Repository<AlertRule>,
  ) {}

  findByServiceId(serviceId: string): Promise<AlertRule | null> {
    return this.repo.findOne({
      where: { service: { id: serviceId } },
    });
  }

  async upsertForService(
    serviceId: string,
    data: {
      consecutiveFailuresThreshold: number;
      consecutiveSuccessesToResolve: number;
      latencyThresholdMs: number | null;
      isEnabled: boolean;
    },
  ): Promise<AlertRule> {
    const existing = await this.findByServiceId(serviceId);
    if (existing) {
      await this.repo.update(existing.id, data);
      const updated = await this.findByServiceId(serviceId);
      if (!updated) {
        throw new Error(`Alert rule for service ${serviceId} missing after update`);
      }
      return updated;
    }

    return this.repo.save(
      this.repo.create({
        service: { id: serviceId },
        ...data,
      }),
    );
  }
}