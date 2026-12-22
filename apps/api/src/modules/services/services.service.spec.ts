import { NotFoundException } from '@nestjs/common';
import { ServiceType } from '@acme/contracts';
import { describe, expect, it, vi } from 'vitest';
import { MonitoredService } from '../../domain/entities/service.entity.js';
import { ServicesRepository } from '../../infrastructure/persistence/repositories/services.repository.js';
import { ServicesService } from './services.service.js';

describe('ServicesService', () => {
  const userId = 'user-1';
  const service: MonitoredService = {
    id: 'svc-1',
    user: { id: userId } as MonitoredService['user'],
    name: 'API',
    type: ServiceType.REST as MonitoredService['type'],
    url: 'https://example.com',
    method: 'GET',
    headers: null,
    body: null,
    graphqlQuery: null,
    intervalSeconds: 60,
    timeoutMs: 10_000,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  function createService(overrides?: Partial<ServicesRepository>) {
    const repository = {
      repository: {
        findOne: vi.fn(),
        save: vi.fn().mockImplementation((entity) => Promise.resolve({ ...service, ...entity })),
        create: vi.fn().mockImplementation((data) => ({ ...service, ...data })),
        update: vi.fn().mockResolvedValue(undefined),
        delete: vi.fn().mockResolvedValue({ affected: 1 }),
      },
      findAllByUserId: vi.fn().mockResolvedValue([service]),
      findByIdAndUserId: vi.fn().mockResolvedValue(service),
      ...overrides,
    } as unknown as ServicesRepository;
    return { service: new ServicesService(repository), repository };
  }

  it('listForUser scopes to owner', async () => {
    const { service: servicesService, repository } = createService();
    await expect(servicesService.listForUser(userId)).resolves.toEqual([service]);
    expect(repository.findAllByUserId).toHaveBeenCalledWith(userId);
  });

  it('createForUser sets user_id from caller', async () => {
    const { service: servicesService, repository } = createService();
    vi.mocked(repository.findByIdAndUserId).mockResolvedValue(null);

    await servicesService.createForUser(userId, {
      name: 'New',
      type: ServiceType.REST,
      url: 'https://api.example.com',
      method: 'GET',
      intervalSeconds: 60,
      timeoutMs: 10_000,
      isActive: true,
    });

    expect(repository.repository.save).toHaveBeenCalled();
    expect(repository.repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        user: { id: userId },
        name: 'New',
      }),
    );
  });

  it('getForUser rejects unknown or other users service', async () => {
    const { service: servicesService } = createService({
      findByIdAndUserId: vi.fn().mockResolvedValue(null),
    });
    await expect(servicesService.getForUser('missing', userId)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('deleteForUser removes only owned rows', async () => {
    const { service: servicesService, repository } = createService();
    vi.mocked(repository.repository.findOne).mockResolvedValue(service);

    await servicesService.deleteForUser(service.id, userId);

    expect(repository.findByIdAndUserId).toHaveBeenCalledWith(service.id, userId);
    expect(repository.repository.delete).toHaveBeenCalledWith(service.id);
  });
});