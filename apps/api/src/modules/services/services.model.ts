import { BadRequestException } from '@nestjs/common';
import { Field, Float, ID, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { MonitoringResultObject } from '../monitoring/monitoring.model.js';

registerEnumType(ServiceType, { name: 'ServiceType' });

@ObjectType('MonitoredService')
export class MonitoredServiceObject {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field(() => ServiceType)
  type!: ServiceType;

  @Field()
  url!: string;

  @Field()
  method!: string;

  @Field(() => String, {
    nullable: true,
    description: 'JSON object of request header names to values',
  })
  headersJson!: string | null;

  @Field(() => String, { nullable: true })
  body!: string | null;

  @Field(() => String, { nullable: true })
  graphqlQuery!: string | null;

  @Field(() => Int)
  intervalSeconds!: number;

  @Field(() => Int)
  timeoutMs!: number;

  @Field()
  isActive!: boolean;

  @Field(() => MonitoringResultObject, {
    nullable: true,
    description: 'Most recent health check result',
  })
  latestResult?: MonitoringResultObject | null;

  @Field(() => Float, {
    nullable: true,
    description: 'Uptime percentage over the rolling last 24 hours',
  })
  uptime24h?: number | null;

  @Field(() => Float, {
    nullable: true,
    description: 'Uptime percentage over the rolling last 7 days',
  })
  uptime7d?: number | null;
}

@InputType()
export class CreateServiceInput {
  @Field()
  name!: string;

  @Field(() => ServiceType)
  type!: ServiceType;

  @Field()
  url!: string;

  @Field({ nullable: true })
  method?: string;

  @Field(() => String, {
    nullable: true,
    description: 'JSON string map of header names to values',
  })
  headersJson?: string | null;

  @Field(() => String, { nullable: true })
  body?: string | null;

  @Field(() => String, { nullable: true })
  graphqlQuery?: string | null;

  @Field(() => Int, { nullable: true })
  intervalSeconds?: number;

  @Field(() => Int, { nullable: true })
  timeoutMs?: number;

  @Field({ nullable: true })
  isActive?: boolean;
}

@InputType()
export class UpdateServiceInput {
  @Field({ nullable: true })
  name?: string;

  @Field(() => ServiceType, { nullable: true })
  type?: ServiceType;

  @Field({ nullable: true })
  url?: string;

  @Field({ nullable: true })
  method?: string;

  @Field(() => String, { nullable: true })
  headersJson?: string | null;

  @Field(() => String, { nullable: true })
  body?: string | null;

  @Field(() => String, { nullable: true })
  graphqlQuery?: string | null;

  @Field(() => Int, { nullable: true })
  intervalSeconds?: number;

  @Field(() => Int, { nullable: true })
  timeoutMs?: number;

  @Field({ nullable: true })
  isActive?: boolean;
}

export function toMonitoredServiceObject(entity: MonitoredService): MonitoredServiceObject {
  return {
    id: entity.id,
    name: entity.name,
    type: entity.type,
    url: entity.url,
    method: entity.method,
    headersJson: entity.headers ? JSON.stringify(entity.headers) : null,
    body: entity.body,
    graphqlQuery: entity.graphqlQuery,
    intervalSeconds: entity.intervalSeconds,
    timeoutMs: entity.timeoutMs,
    isActive: entity.isActive,
  };
}

export function graphQlInputToContractShape(
  input: CreateServiceInput | UpdateServiceInput,
): Record<string, unknown> {
  const { headersJson, ...rest } = input;
  const out: Record<string, unknown> = { ...rest };

  if (headersJson !== undefined) {
    if (headersJson === null || headersJson.trim() === '') {
      out.headers = null;
    } else {
      try {
        const parsed: unknown = JSON.parse(headersJson);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          throw new BadRequestException('headersJson must be a JSON object');
        }
        out.headers = parsed;
      } catch (error) {
        if (error instanceof BadRequestException) {
          throw error;
        }
        throw new BadRequestException('headersJson must be valid JSON');
      }
    }
  }

  return out;
}