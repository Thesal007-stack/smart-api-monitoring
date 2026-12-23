import { Float, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { MonitoredServiceObject } from '../services/services.model.js';
import { MonitoringLatestResultLoader } from './monitoring-latest-result.loader.js';
import { MonitoringUptime24hLoader } from './monitoring-uptime24h.loader.js';
import { MonitoringUptime7dLoader } from './monitoring-uptime7d.loader.js';
import { MonitoringResultObject, toMonitoringResultObject } from './monitoring.model.js';

@Resolver(() => MonitoredServiceObject)
export class MonitoredServiceResolver {
  constructor(
    private readonly latestResultLoader: MonitoringLatestResultLoader,
    private readonly uptime24hLoader: MonitoringUptime24hLoader,
    private readonly uptime7dLoader: MonitoringUptime7dLoader,
  ) {}

  @ResolveField(() => MonitoringResultObject, {
    nullable: true,
    description: 'Most recent probe result for this service',
  })
  async latestResult(
    @Parent() service: MonitoredServiceObject,
  ): Promise<MonitoringResultObject | null> {
    const entity = await this.latestResultLoader.load(service.id);
    return entity ? toMonitoringResultObject(entity) : null;
  }

  @ResolveField(() => Float, {
    nullable: true,
    description: 'Uptime percentage over the rolling last 24 hours',
  })
  uptime24h(@Parent() service: MonitoredServiceObject): Promise<number | null> {
    return this.uptime24hLoader.load(service.id);
  }

  @ResolveField(() => Float, {
    nullable: true,
    description: 'Uptime percentage over the rolling last 7 days',
  })
  uptime7d(@Parent() service: MonitoredServiceObject): Promise<number | null> {
    return this.uptime7dLoader.load(service.id);
  }
}