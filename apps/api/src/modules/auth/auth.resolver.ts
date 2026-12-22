import { loginInputSchema, registerInputSchema } from '@acme/contracts';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AuthPayload, toAuthPayload } from './auth.model.js';
import { AuthService } from './auth.service.js';
import { parseInput } from './parse-input.js';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthPayload, { description: 'Create an account and receive an access token' })
  async register(
    @Args('email') email: string,
    @Args('password') password: string,
  ): Promise<AuthPayload> {
    const input = parseInput(registerInputSchema, { email, password });
    const result = await this.authService.register(input);
    return toAuthPayload(result);
  }

  @Mutation(() => AuthPayload, { description: 'Verify credentials and receive an access token' })
  async login(
    @Args('email') email: string,
    @Args('password') password: string,
  ): Promise<AuthPayload> {
    const input = parseInput(loginInputSchema, { email, password });
    const result = await this.authService.login(input);
    return toAuthPayload(result);
  }
}