import { z } from "zod";
export declare const ALERT_CONSECUTIVE_FAILURES_MIN = 1;
export declare const ALERT_CONSECUTIVE_FAILURES_MAX = 20;
export declare const ALERT_CONSECUTIVE_SUCCESSES_MIN = 1;
export declare const ALERT_CONSECUTIVE_SUCCESSES_MAX = 20;
export declare const ALERT_LATENCY_THRESHOLD_MS_MAX = 3600000;
export declare const upsertAlertRuleSchema: z.ZodObject<{
    consecutiveFailuresThreshold: z.ZodNumber;
    consecutiveSuccessesToResolve: z.ZodNumber;
    latencyThresholdMs: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    isEnabled: z.ZodBoolean;
}, z.core.$strip>;
export type UpsertAlertRuleInput = z.infer<typeof upsertAlertRuleSchema>;
