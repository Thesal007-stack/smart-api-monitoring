import { loginInputSchema } from '@acme/contracts';
import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { parseInput } from './parse-input.js';

describe('parseInput', () => {
  it('returns parsed value when schema passes', () => {
    expect(parseInput(loginInputSchema, { email: 'a@b.com', password: 'x' })).toEqual({
      email: 'a@b.com',
      password: 'x',
    });
  });

  it('throws BadRequestException when schema fails', () => {
    expect(() => parseInput(loginInputSchema, { email: 'not-email', password: '' })).toThrow(
      BadRequestException,
    );
  });
});