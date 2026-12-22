import { User } from '../../domain/entities/user.entity.js';
import { UserObject } from './users.model.js';
export declare class UsersResolver {
    me(user: User): UserObject;
}
