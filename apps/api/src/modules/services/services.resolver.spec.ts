import { describe, expect, it, vi } from 'vitest';
import { ServiceType } from '../../domain/entities/service-type.enum.js';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { toMonitoredServiceObject } from './services.model.js';
import { ServicesResolver } from './services.resolver.js';
import { ServicesService } from './services.service.js';

describe('ServicesResolver', () => {
  const user = {
    id: 'user-1',
    email: 'u@example.com',
    passwordHash: 'hash',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const serviceEntity = {
    id: 'svc-1',
    user,
    name: 'API',
    type: ServiceType.REST,
    url: 'https://example.com/health',
    method: 'GET',
    headers: { Authorization: 'Bearer x' },
    body: null,
    graphqlQuery: null,
    intervalSeconds: 60,
    timeoutMs: 10_000,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('services lists entities for the current user', async () => {
    const servicesService = {
      listForUser: vi.fn().mockResolvedValue([serviceEntity]),
      getForUser: vi.fn(),
      createForUser: vi.fn(),
      updateForUser: vi.fn(),
      deleteForUser: vi.fn(),
    } as unknown as ServicesService;
    const resolver = new ServicesResolver(servicesService);

    const result = await resolver.services(user);

    expect(servicesService.listForUser).toHaveBeenCalledWith('user-1');
    expect(result).toEqual([toMonitoredServiceObject(serviceEntity)]);
  });

  it('service loads one entity for the current user', async () => {
    const servicesService = {
      listForUser: vi.fn(),
      getForUser: vi.fn().mockResolvedValue(serviceEntity),
      createForUser: vi.fn(),
      updateForUser: vi.fn(),
      deleteForUser: vi.fn(),
    } as unknown as ServicesService;
    const resolver = new ServicesResolver(servicesService);

    const result = await resolver.service(user, 'svc-1');

    expect(servicesService.getForUser).toHaveBeenCalledWith('svc-1', 'user-1');
    expect(result).toEqual(toMonitoredServiceObject(serviceEntity));
  });

  it('createService delegates to ServicesService and maps the entity', async () => {
    const servicesService = {
      listForUser: vi.fn(),
      getForUser: vi.fn(),
      createForUser: vi.fn().mockResolvedValue(serviceEntity),
      updateForUser: vi.fn(),
      deleteForUser: vi.fn(),
    } as unknown as ServicesService;
    const resolver = new ServicesResolver(servicesService);

    const result = await resolver.createService(user, {
      name: 'API',
      type: ServiceType.REST,
      url: 'https://example.com/health',
      headersJson: '{"Authorization":"Bearer x"}',
    });

    expect(servicesService.createForUser).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({
        name: 'API',
        url: 'https://example.com/health',
        headers: { Authorization: 'Bearer x' },
      }),
    );
    expect(result).toEqual(toMonitoredServiceObject(serviceEntity));
  });

  it('updateService delegates to ServicesService', async () => {
    const updated = { ...serviceEntity, name: 'Renamed' };
    const servicesService = {
      listForUser: vi.fn(),
      getForUser: vi.fn(),
      createForUser: vi.fn(),
      updateForUser: vi.fn().mockResolvedValue(updated),
      deleteForUser: vi.fn(),
    } as unknown as ServicesService;
    const resolver = new ServicesResolver(servicesService);

    const result = await resolver.updateService(user, 'svc-1', { name: 'Renamed' });

    expect(servicesService.updateForUser).toHaveBeenCalledWith(
      'svc-1',
      'user-1',
      expect.objectContaining({ name: 'Renamed' }),
    );
    expect(result.name).toBe('Renamed');
  });

  it('deleteService delegates to ServicesService and returns true', async () => {
    const servicesService = {
      listForUser: vi.fn(),
      getForUser: vi.fn(),
      createForUser: vi.fn(),
      updateForUser: vi.fn(),
      deleteForUser: vi.fn().mockResolvedValue(undefined),
    } as unknown as ServicesService;
    const resolver = new ServicesResolver(servicesService);

    await expect(resolver.deleteService(user, 'svc-1')).resolves.toBe(true);
    expect(servicesService.deleteForUser).toHaveBeenCalledWith('svc-1', 'user-1');
  });
});