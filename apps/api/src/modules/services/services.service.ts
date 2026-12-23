import type { CreateServiceInput, UpdateServiceInput } from '@acme/contracts';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { BaseService } from '../../shared/base.service.js';

@Injectable()
export class ServicesService extends BaseService<MonitoredService> {
  constructor(private readonly servicesRepository: ServicesRepository) {
    super(servicesRepository.repository);
  }

  listForUser(userId: string): Promise<MonitoredService[]> {
    return this.servicesRepository.findAllByUserId(userId);
  }

  listActive(): Promise<MonitoredService[]> {
    return this.servicesRepository.findAllActive();
  }

  /** Load a service for internal monitoring jobs (no user ownership filter). */
  async getByIdForMonitoring(serviceId: string): Promise<MonitoredService> {
    const service = await this.servicesRepository.findByIdWithOwner(serviceId);
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    return service;
  }

  getForUser(serviceId: string, userId: string): Promise<MonitoredService> {
    return this.findOwnedOrFail(serviceId, userId);
  }

  createForUser(userId: string, input: CreateServiceInput): Promise<MonitoredService> {
    return this.create({
      user: { id: userId },
      name: input.name,
      type: input.type as ServiceType,
      url: input.url,
      method: input.method,
      headers: input.headers ?? null,
      body: input.body ?? null,
      graphqlQuery: input.graphqlQuery ?? null,
      intervalSeconds: input.intervalSeconds,
      timeoutMs: input.timeoutMs,
      isActive: input.isActive,
    });
  }

  async updateForUser(
    serviceId: string,
    userId: string,
    input: UpdateServiceInput,
  ): Promise<MonitoredService> {
    await this.findOwnedOrFail(serviceId, userId);
    return this.update(serviceId, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.type !== undefined ? { type: input.type as ServiceType } : {}),
      ...(input.url !== undefined ? { url: input.url } : {}),
      ...(input.method !== undefined ? { method: input.method } : {}),
      ...(input.headers !== undefined ? { headers: input.headers ?? null } : {}),
      ...(input.body !== undefined ? { body: input.body ?? null } : {}),
      ...(input.graphqlQuery !== undefined
        ? { graphqlQuery: input.graphqlQuery ?? null }
        : {}),
      ...(input.intervalSeconds !== undefined
        ? { intervalSeconds: input.intervalSeconds }
        : {}),
      ...(input.timeoutMs !== undefined ? { timeoutMs: input.timeoutMs } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    });
  }

  async deleteForUser(serviceId: string, userId: string): Promise<void> {
    await this.findOwnedOrFail(serviceId, userId);
    await this.remove(serviceId);
  }

  private async findOwnedOrFail(serviceId: string, userId: string): Promise<MonitoredService> {
    const service = await this.servicesRepository.findByIdAndUserId(serviceId, userId);
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    return service;
  }
}