import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { User } from '../../domain/entities/user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { GqlAuthGuard } from '../auth/gql-auth.guard.js';
import { UserObject, toUserObject } from './users.model.js';

@Resolver(() => UserObject)
export class UsersResolver {
  @UseGuards(GqlAuthGuard)
  @Query(() => UserObject, { description: 'Current authenticated user' })
  me(@CurrentUser() user: User): UserObject {
    return toUserObject(user);
  }
}