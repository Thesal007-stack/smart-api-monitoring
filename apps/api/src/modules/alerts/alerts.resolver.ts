import { type UpsertAlertRuleInput as UpsertAlertRuleDto, upsertAlertRuleSchema } from '@acme/contracts';
import { UseGuards } from '@nestjs/common';
import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { parseInput } from '../auth/parse-input.js';
import {
  AlertRuleObject,
  IncidentObject,
  UpsertAlertRuleInput,
  toAlertRuleObject,
  toIncidentObject,
} from './alerts.model.js';
import { AlertRulesService } from './alert-rules.service.js';
import { IncidentStatus } from './incident-status.enum.js';
import { IncidentsService } from './incidents.service.js';

@Resolver()
export class AlertsResolver {
  constructor(
    private readonly incidentsService: IncidentsService,
    private readonly alertRulesService: AlertRulesService,
  ) {}

  @UseGuards(GqlAuthGuard)
  @Query(() => [IncidentObject], {
    description: 'Incidents for services you own (newest first)',
  })
  async incidents(
    @CurrentUser() user: User,
    @Args('status', { type: () => IncidentStatus, nullable: true }) status?: IncidentStatus,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 50 }) limit?: number,
  ): Promise<IncidentObject[]> {
    const rows = await this.incidentsService.listForUser(user.id, { status, limit });
    return rows.map(toIncidentObject);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => IncidentObject, { description: 'Single incident you own' })
  async incident(
    @CurrentUser() user: User,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<IncidentObject> {
    const entity = await this.incidentsService.getByIdForUser(id, user.id);
    return toIncidentObject(entity);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => AlertRuleObject, {
    nullable: true,
    description:
      'Per-service alert thresholds; null uses built-in defaults until configured',
  })
  async alertRule(
    @CurrentUser() user: User,
    @Args('serviceId', { type: () => ID }) serviceId: string,
  ): Promise<AlertRuleObject | null> {
    const entity = await this.alertRulesService.getForService(serviceId, user.id);
    if (!entity) {
      return null;
    }
    return toAlertRuleObject(entity, serviceId);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => AlertRuleObject, {
    description: 'Create or update alert thresholds for a service you own',
  })
  async upsertAlertRule(
    @CurrentUser() user: User,
    @Args('serviceId', { type: () => ID }) serviceId: string,
    @Args('input') input: UpsertAlertRuleInput,
  ): Promise<AlertRuleObject> {
    const validated = parseInput(upsertAlertRuleSchema, {
      consecutiveFailuresThreshold: input.consecutiveFailuresThreshold,
      consecutiveSuccessesToResolve: input.consecutiveSuccessesToResolve,
      latencyThresholdMs: input.latencyThresholdMs,
      isEnabled: input.isEnabled,
    }) as UpsertAlertRuleDto;
    const entity = await this.alertRulesService.upsertForService(serviceId, user.id, validated);
    return toAlertRuleObject(entity, serviceId);
  }
}