import type { UpsertAlertRuleInput } from '@acme/contracts';
import { Injectable } from '@nestjs/common';
import { AlertRule } from '../../domain/entities/alert-rule.entity.js';
import { AlertRulesRepository } from '../../infrastructure/persistence/repositories/alert-rules.repository.js';
import { ServicesService } from '../services/services.service.js';

/** Per-service alert rule reads and writes (ownership enforced). */
@Injectable()
export class AlertRulesService {
  constructor(
    private readonly alertRulesRepository: AlertRulesRepository,
    private readonly servicesService: ServicesService,
  ) {}

  async getForService(serviceId: string, userId: string): Promise<AlertRule | null> {
    await this.servicesService.getForUser(serviceId, userId);
    return this.alertRulesRepository.findByServiceId(serviceId);
  }

  async upsertForService(
    serviceId: string,
    userId: string,
    input: UpsertAlertRuleInput,
  ): Promise<AlertRule> {
    await this.servicesService.getForUser(serviceId, userId);
    return this.alertRulesRepository.upsertForService(serviceId, {
      consecutiveFailuresThreshold: input.consecutiveFailuresThreshold,
      consecutiveSuccessesToResolve: input.consecutiveSuccessesToResolve,
      latencyThresholdMs: input.latencyThresholdMs ?? null,
      isEnabled: input.isEnabled,
    });
  }
}