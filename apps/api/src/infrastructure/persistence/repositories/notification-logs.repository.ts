import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationLogStatus } from '../../../domain/entities/notification-log-status.enum.js';
import { NotificationLog } from '../../../domain/entities/notification-log.entity.js';

@Injectable()
export class NotificationLogsRepository {
  constructor(
    @InjectRepository(NotificationLog)
    private readonly repo: Repository<NotificationLog>,
  ) {}

  recordAttempt(
    channelId: string,
    incidentId: string | null,
    status: NotificationLogStatus,
    externalMessageId: string | null,
    errorMessage: string | null,
  ): Promise<NotificationLog> {
    return this.repo.save(
      this.repo.create({
        channel: { id: channelId },
        incident: incidentId ? { id: incidentId } : null,
        status,
        externalMessageId,
        errorMessage,
      }),
    );
  }
}