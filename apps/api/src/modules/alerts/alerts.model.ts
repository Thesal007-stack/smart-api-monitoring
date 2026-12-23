import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { AlertRule } from '../../domain/entities/alert-rule.entity.js';
import { Incident } from '../../domain/entities/incident.entity.js';
import { IncidentStatus } from './incident-status.enum.js';

@ObjectType('AlertRule')
export class AlertRuleObject {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  serviceId!: string;

  @Field(() => Int)
  consecutiveFailuresThreshold!: number;

  @Field(() => Int)
  consecutiveSuccessesToResolve!: number;

  @Field(() => Int, { nullable: true })
  latencyThresholdMs!: number | null;

  @Field()
  isEnabled!: boolean;
}

@InputType()
export class UpsertAlertRuleInput {
  @Field(() => Int)
  consecutiveFailuresThreshold!: number;

  @Field(() => Int)
  consecutiveSuccessesToResolve!: number;

  @Field(() => Int, { nullable: true })
  latencyThresholdMs?: number | null;

  @Field()
  isEnabled!: boolean;
}

@ObjectType('Incident')
export class IncidentObject {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  serviceId!: string;

  @Field(() => String, { description: 'Monitored service display name' })
  serviceName!: string;

  @Field(() => IncidentStatus)
  status!: IncidentStatus;

  @Field(() => String, { description: 'ISO-8601 when the incident started' })
  startedAt!: string;

  @Field(() => String, {
    nullable: true,
    description: 'ISO-8601 when the incident resolved',
  })
  resolvedAt!: string | null;

  @Field(() => String, { nullable: true })
  lastErrorMessage!: string | null;
}

export function toAlertRuleObject(entity: AlertRule, serviceId: string): AlertRuleObject {
  return {
    id: entity.id,
    serviceId,
    consecutiveFailuresThreshold: entity.consecutiveFailuresThreshold,
    consecutiveSuccessesToResolve: entity.consecutiveSuccessesToResolve,
    latencyThresholdMs: entity.latencyThresholdMs,
    isEnabled: entity.isEnabled,
  };
}

export function toIncidentObject(entity: Incident): IncidentObject {
  return {
    id: entity.id,
    serviceId: entity.service.id,
    serviceName: entity.service.name,
    status: entity.status,
    startedAt: entity.startedAt.toISOString(),
    resolvedAt: entity.resolvedAt?.toISOString() ?? null,
    lastErrorMessage: entity.lastErrorMessage,
  };
}