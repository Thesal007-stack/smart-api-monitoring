import { Test, TestingModule } from '@nestjs/testing';
import { HealthResolver } from './health.resolver.js';

describe('HealthResolver', () => {
  let resolver: HealthResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HealthResolver],
    }).compile();

    resolver = module.get(HealthResolver);
  });

  it('health returns ok status and ISO timestamp', () => {
    const result = resolver.health();
    expect(result.status).toBe('ok');
    expect(() => new Date(result.timestamp)).not.toThrow();
    expect(new Date(result.timestamp).toISOString()).toBe(result.timestamp);
  });
});