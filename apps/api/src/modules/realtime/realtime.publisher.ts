import { Inject, Injectable } from '@nestjs/common';
import type { PubSub } from 'graphql-subscriptions';
import type { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import type { IncidentObject } from '../alerts/alerts.model.js';
import { toMonitoringResultObject } from '../monitoring/monitoring.model.js';
import {
  INCIDENT_UPDATED_TRIGGER,
  PUB_SUB,
  SERVICE_STATUS_UPDATED_TRIGGER,
} from './realtime.constants.js';

/** Pushes GraphQL subscription events after domain-side monitoring changes (P7-T02+). */
@Injectable()
export class RealtimePublisher {
  constructor(@Inject(PUB_SUB) private readonly pubSub: PubSub) {}

  async publishServiceStatusUpdated(
    ownerUserId: string,
    serviceId: string,
    result: MonitoringResult,
  ): Promise<void> {
    await this.pubSub.publish(SERVICE_STATUS_UPDATED_TRIGGER, {
      serviceStatusUpdated: {
        serviceId,
        result: toMonitoringResultObject(result),
      },
      ownerUserId,
    });
  }

  async publishIncidentUpdated(ownerUserId: string, incident: IncidentObject): Promise<void> {
    await this.pubSub.publish(INCIDENT_UPDATED_TRIGGER, {
      incidentUpdated: incident,
      ownerUserId,
    });
  }
}