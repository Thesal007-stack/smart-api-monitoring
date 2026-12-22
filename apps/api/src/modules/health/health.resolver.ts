import { Query, Resolver } from '@nestjs/graphql';
import { Health } from './health.model.js';

@Resolver()
export class HealthResolver {
  @Query(() => Health, { description: 'API liveness check' })
  health(): Health {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}