import { UserRole } from '../../domain/entities/user-role.enum.js';
import { User as UserEntity } from '../../domain/entities/user.entity.js';
export declare class UserObject {
    id: string;
    email: string;
    role: UserRole;
}
export declare function toUserObject(entity: UserEntity): UserObject;
