import type { MonitoringResult } from '../../domain/entities/monitoring-result.entity.js';
import type { AlertRule } from '../../domain/entities/alert-rule.entity.js';
export type EffectiveAlertRule = {
    isEnabled: boolean;
    consecutiveFailuresThreshold: number;
    consecutiveSuccessesToResolve: number;
    latencyThresholdMs: number | null;
};
export declare function effectiveAlertRule(rule: AlertRule | null): EffectiveAlertRule;
export declare function isFailureForAlerts(result: MonitoringResult, rule: EffectiveAlertRule): boolean;
export declare function countConsecutiveFromNewest(recentResults: MonitoringResult[], matches: (result: MonitoringResult) => boolean): number;
export declare function historyLimitForRule(rule: EffectiveAlertRule): number;
