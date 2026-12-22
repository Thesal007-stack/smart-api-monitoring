import type { StandardSchemaV1 } from '@standard-schema/spec';
import { BadRequestException } from '@nestjs/common';

export function parseInput<T>(schema: StandardSchemaV1<T>, value: unknown): T {
  const result = schema['~standard'].validate(value);
  if (result instanceof Promise) {
    throw new BadRequestException('Async validation is not supported for auth inputs');
  }
  if (result.issues) {
    const messages = result.issues.map((issue) => issue.message);
    throw new BadRequestException(messages);
  }
  return result.value;
}