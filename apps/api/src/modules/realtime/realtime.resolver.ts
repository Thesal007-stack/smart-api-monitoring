import { Inject, UseGuards } from '@nestjs/common';
import { Args, GqlExecutionContext, ID, Resolver, Subscription } from '@nestjs/graphql';
import type { PubSub } from 'graphql-subscriptions';
import type { User } from '../../domain/entities/user.entity.js';
import { IncidentObject } from '../alerts/alerts.model.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import type { Request } from 'express';
import {
  INCIDENT_UPDATED_TRIGGER,
  PUB_SUB,
  SERVICE_STATUS_UPDATED_TRIGGER,
} from './realtime.constants.js';
import { ServiceStatusUpdateObject } from './realtime.model.js';

type ServiceStatusUpdatedPayload = {
  serviceStatusUpdated: ServiceStatusUpdateObject;
  ownerUserId: string;
};

type IncidentUpdatedPayload = {
  incidentUpdated: IncidentObject;
  ownerUserId: string;
};

function currentUserIdFromFilterContext(context: unknown): string | undefined {
  const gqlContext = GqlExecutionContext.create(context as Parameters<typeof GqlExecutionContext.create>[0]);
  const { req } = gqlContext.getContext<{ req: Request & { user?: User } }>();
  return req.user?.id;
}

@Resolver()
export class RealtimeResolver {
  constructor(@Inject(PUB_SUB) private readonly pubSub: PubSub) {}

  @UseGuards(GqlAuthGuard)
  @Subscription(() => ServiceStatusUpdateObject, {
    name: 'serviceStatusUpdated',
    filter: (
      payload: ServiceStatusUpdatedPayload,
      variables: { serviceId?: string | null },
      context: unknown,
    ) => {
      const userId = currentUserIdFromFilterContext(context);
      if (!userId || payload.ownerUserId !== userId) {
        return false;
      }
      if (variables.serviceId && payload.serviceStatusUpdated.serviceId !== variables.serviceId) {
        return false;
      }
      return true;
    },
    resolve: (payload: ServiceStatusUpdatedPayload) => payload.serviceStatusUpdated,
  })
  serviceStatusUpdated(
    @Args('serviceId', { type: () => ID, nullable: true })
    _serviceId?: string | null,
  ) {
    return this.pubSub.asyncIterableIterator<ServiceStatusUpdatedPayload>(
      SERVICE_STATUS_UPDATED_TRIGGER,
    );
  }

  @UseGuards(GqlAuthGuard)
  @Subscription(() => IncidentObject, {
    name: 'incidentUpdated',
    filter: (payload: IncidentUpdatedPayload, _variables: unknown, context: unknown) => {
      const userId = currentUserIdFromFilterContext(context);
      return Boolean(userId && payload.ownerUserId === userId);
    },
    resolve: (payload: IncidentUpdatedPayload) => payload.incidentUpdated,
  })
  incidentUpdated() {
    return this.pubSub.asyncIterableIterator<IncidentUpdatedPayload>(INCIDENT_UPDATED_TRIGGER);
  }
}