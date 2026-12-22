import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { ServicesService } from '../services/services.service.js';
import { MonitoringResultObject, toMonitoringResultObject } from './monitoring.model.js';
import { MonitoringService } from './monitoring.service.js';

@Resolver()
export class MonitoringResolver {
  constructor(
    private readonly monitoringService: MonitoringService,
    private readonly servicesService: ServicesService,
  ) {}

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