import { DEFAULT_CONSECUTIVE_FAILURES_THRESHOLD, DEFAULT_CONSECUTIVE_SUCCESSES_TO_RESOLVE, } from './alert-defaults.js';
export function effectiveAlertRule(rule) {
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
export function isFailureForAlerts(result, rule) {
    if (!result.success) {
        return true;
    }
    if (rule.latencyThresholdMs != null &&
        result.responseTimeMs > rule.latencyThresholdMs) {
        return true;
    }
    return false;
}
export function countConsecutiveFromNewest(recentResults, matches) {
    let count = 0;
    for (const row of recentResults) {
        if (!matches(row)) {
            break;
        }
        count += 1;
    }
    return count;
}
export function historyLimitForRule(rule) {
    return Math.max(rule.consecutiveFailuresThreshold, rule.consecutiveSuccessesToResolve, 1);
}
//# sourceMappingURL=alert-evaluation.util.js.map