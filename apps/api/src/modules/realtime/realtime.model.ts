import { Field, ID, ObjectType } from '@nestjs/graphql';
import { MonitoringResultObject } from '../monitoring/monitoring.model.js';

@ObjectType('ServiceStatusUpdate')
export class ServiceStatusUpdateObject {
  @Field(() => ID)
  serviceId!: string;

  @Field(() => MonitoringResultObject)
  result!: MonitoringResultObject;
}