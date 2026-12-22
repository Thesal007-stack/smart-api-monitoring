import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { UserRole } from '../../domain/entities/user-role.enum.js';
import { User as UserEntity } from '../../domain/entities/user.entity.js';

registerEnumType(UserRole, { name: 'UserRole' });

@ObjectType('User')
export class UserObject {
  @Field(() => ID)
  id!: string;

  @Field()
  email!: string;

  @Field(() => UserRole)
  role!: UserRole;
}

export function toUserObject(entity: UserEntity): UserObject {
  return {
    id: entity.id,
    email: entity.email,
    role: entity.role,
  };
}