import { describe, expect, it } from 'vitest';
import { isMonitoringCheckDue } from './monitoring-due.util.js';

describe('isMonitoringCheckDue', () => {
  const now = new Date('2026-01-01T12:00:00.000Z');

  it('is due when there is no prior check', () => {
    expect(isMonitoringCheckDue(60, null, now)).toBe(true);
    expect(isMonitoringCheckDue(60, undefined, now)).toBe(true);
  });

  it('is due when the interval has elapsed', () => {
    const last = new Date('2026-01-01T11:59:00.000Z');
    expect(isMonitoringCheckDue(60, last, now)).toBe(true);
  });

  it('is not due when inside the interval window', () => {
    const last = new Date('2026-01-01T11:59:30.000Z');
    expect(isMonitoringCheckDue(60, last, now)).toBe(false);
  });
});