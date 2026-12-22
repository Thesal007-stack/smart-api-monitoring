import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';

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