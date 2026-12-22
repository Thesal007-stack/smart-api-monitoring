import {
  type CreateServiceInput as CreateServiceDto,
  type UpdateServiceInput as UpdateServiceDto,
  createServiceSchema,
  updateServiceSchema,
} from '@acme/contracts';
import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { parseInput } from '../auth/parse-input.js';
import {
  CreateServiceInput,
  MonitoredServiceObject,
  UpdateServiceInput,
  graphQlInputToContractShape,
  toMonitoredServiceObject,
} from './services.model.js';
import { ServicesService } from './services.service.js';

@Resolver(() => MonitoredServiceObject)
export class ServicesResolver {
  constructor(private readonly servicesService: ServicesService) {}

  @UseGuards(GqlAuthGuard)
  @Query(() => [MonitoredServiceObject], { description: "List the caller's monitored services" })
  async services(@CurrentUser() user: User): Promise<MonitoredServiceObject[]> {
    const entities = await this.servicesService.listForUser(user.id);
    return entities.map(toMonitoredServiceObject);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => MonitoredServiceObject, { description: 'Single monitored service owned by the caller' })
  async service(
    @CurrentUser() user: User,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<MonitoredServiceObject> {
    const entity = await this.servicesService.getForUser(id, user.id);
    return toMonitoredServiceObject(entity);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => MonitoredServiceObject, { description: 'Register a monitored API endpoint' })
  async createService(
    @CurrentUser() user: User,
    @Args('input') input: CreateServiceInput,
  ): Promise<MonitoredServiceObject> {
    const validated = parseInput(
      createServiceSchema,
      graphQlInputToContractShape(input),
    ) as CreateServiceDto;
    const entity = await this.servicesService.createForUser(user.id, validated);
    return toMonitoredServiceObject(entity);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => MonitoredServiceObject, { description: 'Update monitored service configuration' })
  async updateService(
    @CurrentUser() user: User,
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateServiceInput,
  ): Promise<MonitoredServiceObject> {
    const validated = parseInput(
      updateServiceSchema,
      graphQlInputToContractShape(input),
    ) as UpdateServiceDto;
    const entity = await this.servicesService.updateForUser(id, user.id, validated);
    return toMonitoredServiceObject(entity);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => Boolean, { description: 'Remove a monitored service' })
  async deleteService(
    @CurrentUser() user: User,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    await this.servicesService.deleteForUser(id, user.id);
    return true;
  }
}