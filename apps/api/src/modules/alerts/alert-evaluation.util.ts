import type { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import type { AlertRule } from '../../domain/entities/alert-rule.entity.js';
import {
  DEFAULT_CONSECUTIVE_FAILURES_THRESHOLD,
  DEFAULT_CONSECUTIVE_SUCCESSES_TO_RESOLVE,
} from './alert-defaults.js';

export type EffectiveAlertRule = {
  isEnabled: boolean;
  consecutiveFailuresThreshold: number;
  consecutiveSuccessesToResolve: number;
  latencyThresholdMs: number | null;
};

export function effectiveAlertRule(rule: AlertRule | null): EffectiveAlertRule {
  if (!rule) {
    return {
      isEnabled: true,
      consecutiveFailuresThreshold: DEFAULT_CONSECUTIVE_FAILURES_THRESHOLD,
      consecutiveSuccessesToResolve: DEFAULT_CONSECUTIVE_SUCCESSES_TO_RESOLVE,
      latencyThresholdMs: null,
    };
  }

  return {
    isEnabled: rule.isEnabled,
    consecutiveFailuresThreshold: rule.consecutiveFailuresThreshold,
    consecutiveSuccessesToResolve: rule.consecutiveSuccessesToResolve,
    latencyThresholdMs: rule.latencyThresholdMs,
  };
}

/** Whether a stored check counts as a failure for alert streaks (incl. optional latency rule). */
export function isFailureForAlerts(
  result: MonitoringResult,
  rule: EffectiveAlertRule,
): boolean {
  if (!result.success) {
    return true;
  }
  if (
    rule.latencyThresholdMs != null &&
    result.responseTimeMs > rule.latencyThresholdMs
  ) {
    return true;
  }
  return false;
}

/**
 * Count matching outcomes from newest to oldest.
 * `recentResults` must be ordered by `checkedAt` DESC.
 */
export function countConsecutiveFromNewest(
  recentResults: MonitoringResult[],
  matches: (result: MonitoringResult) => boolean,
): number {
  let count = 0;
  for (const row of recentResults) {
    if (!matches(row)) {
      break;
    }
    count += 1;
  }
  return count;
}

export function historyLimitForRule(rule: EffectiveAlertRule): number {
  return Math.max(
    rule.consecutiveFailuresThreshold,
    rule.consecutiveSuccessesToResolve,
    1,
  );
}