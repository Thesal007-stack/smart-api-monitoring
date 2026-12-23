import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MonitoredService } from '../../../domain/entities/service.entity.js';

@Injectable()
export class ServicesRepository {
  constructor(
    @InjectRepository(MonitoredService)
    private readonly repo: Repository<MonitoredService>,
  ) {}

  get repository(): Repository<MonitoredService> {
    return this.repo;
  }

  findAllByUserId(userId: string): Promise<MonitoredService[]> {
    return this.repo.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  findByIdAndUserId(id: string, userId: string): Promise<MonitoredService | null> {
    return this.repo.findOne({
      where: { id, user: { id: userId } },
    });
  }

  findByIdWithOwner(id: string): Promise<MonitoredService | null> {
    return this.repo.findOne({
      where: { id },
      relations: { user: true },
    });
  }

  findAllActive(): Promise<MonitoredService[]> {
    return this.repo.find({
      where: { isActive: true },
      order: { createdAt: 'ASC' },
    });
  }
}