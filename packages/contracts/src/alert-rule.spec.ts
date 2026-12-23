import { describe, expect, it } from "vitest";
import { upsertAlertRuleSchema } from "./alert-rule.js";

describe("upsertAlertRuleSchema", () => {
  it("accepts valid thresholds", () => {
    const result = upsertAlertRuleSchema.safeParse({
      consecutiveFailuresThreshold: 3,
      consecutiveSuccessesToResolve: 2,
      latencyThresholdMs: null,
      isEnabled: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects failure threshold below minimum", () => {
    const result = upsertAlertRuleSchema.safeParse({
      consecutiveFailuresThreshold: 0,
      consecutiveSuccessesToResolve: 2,
      isEnabled: true,
    });
    expect(result.success).toBe(false);
  });
});