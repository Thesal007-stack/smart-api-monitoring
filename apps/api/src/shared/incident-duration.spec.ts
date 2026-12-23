import { describe, expect, it } from 'vitest';
import { incidentDowntimeMs } from './incident-duration.js';

describe('incidentDowntimeMs', () => {
  it('returns null when the incident is still open', () => {
    const started = new Date('2026-01-01T12:00:00.000Z');
    expect(incidentDowntimeMs(started, null)).toBeNull();
  });

  it('returns non-negative milliseconds between started and resolved', () => {
    const started = new Date('2026-01-01T12:00:00.000Z');
    const resolved = new Date('2026-01-01T12:05:30.000Z');
    expect(incidentDowntimeMs(started, resolved)).toBe(5 * 60_000 + 30_000);
  });
});