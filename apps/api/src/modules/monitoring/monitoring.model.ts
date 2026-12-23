import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import { StatsPeriod } from './stats-period.enum.js';

@ObjectType('MonitoringResult')
export class MonitoringResultObject {
  @Field(() => ID)
  id!: string;

  @Field({ description: 'ISO-8601 timestamp when the probe ran' })
  checkedAt!: string;

  @Field()
  success!: boolean;

  @Field(() => Int, { nullable: true })
  statusCode!: number | null;

  @Field(() => Int)
  responseTimeMs!: number;

  @Field(() => String, { nullable: true })
  errorMessage!: string | null;
}

@ObjectType('MonitoringResultsPage')
export class MonitoringResultsPageObject {
  @Field(() => [MonitoringResultObject])
  items!: MonitoringResultObject[];

  @Field(() => String, {
    nullable: true,
    description: 'Opaque cursor; pass as `cursor` to load the next page',
  })
  nextCursor!: string | null;
}

@ObjectType('DashboardSummary')
export class DashboardSummaryObject {
  @Field(() => Int)
  totalServices!: number;

  @Field(() => Int, {
    description: 'Services whose latest probe succeeded',
  })
  healthyCount!: number;

  @Field(() => Int, {
    description: 'Services whose latest probe failed',
  })
  unhealthyCount!: number;
}

@ObjectType('LatencyStats')
export class LatencyStatsObject {
  @Field(() => StatsPeriod)
  period!: StatsPeriod;

  @Field(() => Int)
  sampleCount!: number;

  @Field(() => Float, { nullable: true, description: 'Mean response time of successful checks' })
  averageMs!: number | null;

  @Field(() => Int, { nullable: true })
  p95Ms!: number | null;

  @Field(() => Int, { nullable: true })
  p99Ms!: number | null;
}

export function toMonitoringResultObject(entity: MonitoringResult): MonitoringResultObject {
  return {
    id: entity.id,
    checkedAt: entity.checkedAt.toISOString(),
    success: entity.success,
    statusCode: entity.statusCode,
    responseTimeMs: entity.responseTimeMs,
    errorMessage: entity.errorMessage,
  };
}