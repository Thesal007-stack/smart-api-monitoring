import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationChannelType } from '../../../domain/entities/notification-channel-type.enum.js';
import { NotificationChannel } from '../../../domain/entities/notification-channel.entity.js';

@Injectable()
export class NotificationChannelsRepository {
  constructor(
    @InjectRepository(NotificationChannel)
    private readonly repo: Repository<NotificationChannel>,
  ) {}

  findEnabledTelegramByUserId(userId: string): Promise<NotificationChannel[]> {
    return this.repo.find({
      where: {
        user: { id: userId },
        type: NotificationChannelType.TELEGRAM,
        isEnabled: true,
      },
      order: { createdAt: 'ASC' },
    });
  }
}