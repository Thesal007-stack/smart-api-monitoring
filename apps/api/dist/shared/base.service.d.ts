import { type DeepPartial, type Repository } from 'typeorm';
export declare abstract class BaseService<T extends {
    id: string;
}> {
    protected readonly repository: Repository<T>;
    constructor(repository: Repository<T>);
    findById(id: string): Promise<T | null>;
    create(data: DeepPartial<T>): Promise<T>;
    update(id: string, data: DeepPartial<T>): Promise<T>;
    remove(id: string): Promise<void>;
}
