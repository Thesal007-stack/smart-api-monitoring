import { UseGuards } from '@nestjs/common';
import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { ServicesService } from '../services/services.service.js';
import {
  DashboardSummaryObject,
  LatencyStatsObject,
  MonitoringResultObject,
  MonitoringResultsPageObject,
  toMonitoringResultObject,
} from './monitoring.model.js';
import { MonitoringService } from './monitoring.service.js';
import { StatsPeriod } from './stats-period.enum.js';

@Resolver()
export class MonitoringResolver {
  constructor(
    private readonly monitoringService: MonitoringService,
    private readonly servicesService: ServicesService,
  ) {}

  @UseGuards(GqlAuthGuard)
  @Query(() => DashboardSummaryObject, {
    description: 'Aggregate health counts for your monitored services',
  })
  async dashboardSummary(@CurrentUser() user: User): Promise<DashboardSummaryObject> {
    return this.monitoringService.getDashboardSummaryForUser(user.id);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => MonitoringResultsPageObject, {
    description: 'Paginated monitoring history for a service you own',
  })
  async monitoringResults(
    @CurrentUser() user: User,
    @Args('serviceId', { type: () => ID }) serviceId: string,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 }) limit: number,
    @Args('cursor', { type: () => String, nullable: true }) cursor?: string | null,
  ): Promise<MonitoringResultsPageObject> {
    await this.servicesService.getForUser(serviceId, user.id);
    const page = await this.monitoringService.listResults(serviceId, limit, cursor ?? null);
    return {
      items: page.items.map(toMonitoringResultObject),
      nextCursor: page.nextCursor,
    };
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => LatencyStatsObject, {
    description: 'Response-time aggregates for successful checks in a rolling window',
  })
  async latencyStats(
    @CurrentUser() user: User,
    @Args('serviceId', { type: () => ID }) serviceId: string,
    @Args('period', { type: () => StatsPeriod, defaultValue: StatsPeriod.HOURS_24 })
    period: StatsPeriod,
  ): Promise<LatencyStatsObject> {
    await this.servicesService.getForUser(serviceId, user.id);
    return this.monitoringService.getLatencyStats(serviceId, period);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => MonitoringResultObject, {
    description: 'Run an immediate health probe for a service you own',
  })
  async runCheckNow(
    @CurrentUser() user: User,
    @Args('serviceId', { type: () => ID }) serviceId: string,
  ): Promise<MonitoringResultObject> {
    await this.servicesService.getForUser(serviceId, user.id);
    const result = await this.monitoringService.runCheck(serviceId);
    return toMonitoringResultObject(result);
  }
}