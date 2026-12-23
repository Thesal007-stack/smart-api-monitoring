import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IncidentStatus } from '../../../domain/entities/incident-status.enum.js';
import { Incident } from '../../../domain/entities/incident.entity.js';

@Injectable()
export class IncidentsRepository {
  constructor(
    @InjectRepository(Incident)
    private readonly repo: Repository<Incident>,
  ) {}

  findById(incidentId: string): Promise<Incident | null> {
    return this.repo.findOne({ where: { id: incidentId } });
  }

  findByIdWithService(incidentId: string): Promise<Incident | null> {
    return this.repo.findOne({
      where: { id: incidentId },
      relations: { service: { user: true } },
    });
  }

  findByIdForUser(incidentId: string, userId: string): Promise<Incident | null> {
    return this.repo.findOne({
      where: {
        id: incidentId,
        service: { user: { id: userId } },
      },
      relations: { service: true },
    });
  }

  findOpenByServiceId(serviceId: string): Promise<Incident | null> {
    return this.repo.findOne({
      where: {
        service: { id: serviceId },
        status: IncidentStatus.OPEN,
      },
      order: { startedAt: 'DESC' },
    });
  }

  findOpenByUserId(userId: string, limit = 100): Promise<Incident[]> {
    return this.findForUser(userId, { status: IncidentStatus.OPEN, limit });
  }

  findForUser(
    userId: string,
    options: { status?: IncidentStatus; limit: number },
  ): Promise<Incident[]> {
    return this.repo.find({
      where: {
        ...(options.status ? { status: options.status } : {}),
        service: { user: { id: userId } },
      },
      relations: { service: true },
      order: { startedAt: 'DESC' },
      take: options.limit,
    });
  }

  openIncident(
    serviceId: string,
    startedAt: Date,
    lastErrorMessage: string | null,
  ): Promise<Incident> {
    return this.repo.save(
      this.repo.create({
        service: { id: serviceId },
        status: IncidentStatus.OPEN,
        startedAt,
        resolvedAt: null,
        lastNotifiedAt: null,
        lastErrorMessage,
      }),
    );
  }

  async resolveIncident(incidentId: string, resolvedAt: Date): Promise<Incident> {
    await this.repo.update(incidentId, {
      status: IncidentStatus.RESOLVED,
      resolvedAt,
    });
    const incident = await this.repo.findOne({ where: { id: incidentId } });
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found after resolve`);
    }
    return incident;
  }

  async updateOpenIncidentError(
    incidentId: string,
    lastErrorMessage: string | null,
  ): Promise<void> {
    await this.repo.update(incidentId, { lastErrorMessage });
  }

  async markLastNotified(incidentId: string, notifiedAt: Date): Promise<void> {
    await this.repo.update(incidentId, { lastNotifiedAt: notifiedAt });
  }
}