import { z } from "zod";

export const ALERT_CONSECUTIVE_FAILURES_MIN = 1;
export const ALERT_CONSECUTIVE_FAILURES_MAX = 20;
export const ALERT_CONSECUTIVE_SUCCESSES_MIN = 1;
export const ALERT_CONSECUTIVE_SUCCESSES_MAX = 20;
export const ALERT_LATENCY_THRESHOLD_MS_MAX = 3_600_000;

export const upsertAlertRuleSchema = z.object({
  consecutiveFailuresThreshold: z
    .number()
    .int()
    .min(
      ALERT_CONSECUTIVE_FAILURES_MIN,
      `Must require at least ${ALERT_CONSECUTIVE_FAILURES_MIN} consecutive failure`,
    )
    .max(
      ALERT_CONSECUTIVE_FAILURES_MAX,
      `Must require at most ${ALERT_CONSECUTIVE_FAILURES_MAX} consecutive failures`,
    ),
  consecutiveSuccessesToResolve: z
    .number()
    .int()
    .min(
      ALERT_CONSECUTIVE_SUCCESSES_MIN,
      `Must require at least ${ALERT_CONSECUTIVE_SUCCESSES_MIN} consecutive success`,
    )
    .max(
      ALERT_CONSECUTIVE_SUCCESSES_MAX,
      `Must require at most ${ALERT_CONSECUTIVE_SUCCESSES_MAX} consecutive successes`,
    ),
  latencyThresholdMs: z
    .number()
    .int()
    .positive()
    .max(ALERT_LATENCY_THRESHOLD_MS_MAX)
    .nullish(),
  isEnabled: z.boolean(),
});

export type UpsertAlertRuleInput = z.infer<typeof upsertAlertRuleSchema>;