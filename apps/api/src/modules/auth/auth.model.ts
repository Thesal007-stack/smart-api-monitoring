import { Field, ObjectType } from '@nestjs/graphql';
import { UserObject, toUserObject } from '../users/users.model.js';
import type { AuthResult } from './auth.service.js';

@ObjectType()
export class AuthPayload {
  @Field()
  accessToken!: string;

  @Field(() => UserObject)
  user!: UserObject;
}

export function toAuthPayload({ accessToken, user }: AuthResult): AuthPayload {
  return {
    accessToken,
    user: toUserObject(user),
  };
}