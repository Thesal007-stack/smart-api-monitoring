import { describe, expect, it } from 'vitest';
import type { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import {
  countConsecutiveFromNewest,
  effectiveAlertRule,
  isFailureForAlerts,
} from './alert-evaluation.util.js';

function row(
  partial: Pick<MonitoringResult, 'success' | 'responseTimeMs'> & {
    errorMessage?: string | null;
  },
): MonitoringResult {
  return {
    id: 'r',
    service: { id: 'svc' } as MonitoringResult['service'],
    checkedAt: new Date(),
    success: partial.success,
    statusCode: partial.success ? 200 : 500,
    responseTimeMs: partial.responseTimeMs,
    errorMessage: partial.errorMessage ?? null,
    createdAt: new Date(),
  };
}

describe('alert evaluation utils', () => {
  const defaults = effectiveAlertRule(null);

  it('uses default thresholds when no alert rule exists', () => {
    expect(defaults.consecutiveFailuresThreshold).toBe(3);
    expect(defaults.consecutiveSuccessesToResolve).toBe(2);
    expect(defaults.isEnabled).toBe(true);
  });

  it('treats probe failures and latency breaches as failures', () => {
    expect(isFailureForAlerts(row({ success: false, responseTimeMs: 1 }), defaults)).toBe(
      true,
    );
    expect(isFailureForAlerts(row({ success: true, responseTimeMs: 500 }), defaults)).toBe(
      false,
    );

    const withLatency = { ...defaults, latencyThresholdMs: 100 };
    expect(
      isFailureForAlerts(row({ success: true, responseTimeMs: 150 }), withLatency),
    ).toBe(true);
  });

  it('counts consecutive outcomes from newest rows', () => {
    const recent = [
      row({ success: false, responseTimeMs: 1 }),
      row({ success: false, responseTimeMs: 1 }),
      row({ success: true, responseTimeMs: 1 }),
    ];
    const isFailure = (r: MonitoringResult) =>
      isFailureForAlerts(r, defaults);

    expect(countConsecutiveFromNewest(recent, isFailure)).toBe(2);
    expect(countConsecutiveFromNewest(recent, (r) => !isFailure(r))).toBe(0);
  });
});