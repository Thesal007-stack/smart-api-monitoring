import { NotFoundException } from '@nestjs/common';
import {
  type DeepPartial,
  type FindOptionsWhere,
  type QueryDeepPartialEntity,
  type Repository,
} from 'typeorm';

export abstract class BaseService<T extends { id: string }> {
  constructor(protected readonly repository: Repository<T>) {}

  findById(id: string): Promise<T | null> {
    return this.repository.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
  }

  create(data: DeepPartial<T>): Promise<T> {
    return this.repository.save(this.repository.create(data));
  }

  async update(id: string, data: DeepPartial<T>): Promise<T> {
    await this.repository.update(id, data as QueryDeepPartialEntity<T>);
    const updated = await this.findById(id);
    if (!updated) {
      throw new NotFoundException(`Record ${id} not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.repository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Record ${id} not found`);
    }
  }
}