import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  decodeMonitoringResultsCursor,
  encodeMonitoringResultsCursor,
} from './monitoring-results-cursor.js';

describe('monitoring-results-cursor', () => {
  const cursor = {
    checkedAt: new Date('2026-01-15T08:30:00.000Z'),
    id: 'result-uuid',
  };

  it('round-trips a cursor through encode/decode', () => {
    const encoded = encodeMonitoringResultsCursor(cursor);
    expect(decodeMonitoringResultsCursor(encoded)).toEqual(cursor);
  });

  it('decode rejects malformed cursors', () => {
    expect(() => decodeMonitoringResultsCursor('not-valid')).toThrow(BadRequestException);
  });
});