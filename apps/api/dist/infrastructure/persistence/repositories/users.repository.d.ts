import { Repository } from 'typeorm';
import { User } from '../../../domain/entities/user.entity.js';
export declare class UsersRepository {
    private readonly repo;
    constructor(repo: Repository<User>);
    get repository(): Repository<User>;
    findByEmail(email: string): Promise<User | null>;
}
