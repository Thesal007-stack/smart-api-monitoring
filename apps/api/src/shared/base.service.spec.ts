import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { BaseService } from './base.service.js';

type StubEntity = { id: string; name: string };

class StubService extends BaseService<StubEntity> {}

describe('BaseService', () => {
  it('findById delegates to the repository', async () => {
    const repository = {
      findOne: vi.fn().mockResolvedValue({ id: '1', name: 'a' }),
    };
    const service = new StubService(repository as never);
    await expect(service.findById('1')).resolves.toEqual({ id: '1', name: 'a' });
    expect(repository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
  });

  it('remove throws when no row was deleted', async () => {
    const repository = { delete: vi.fn().mockResolvedValue({ affected: 0 }) };
    const service = new StubService(repository as never);
    await expect(service.remove('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});