import { describe, expect, it } from "vitest";
import { ServiceType } from "./service-type.js";
import { SERVICE_INTERVAL_SECONDS_MIN, SERVICE_TIMEOUT_MS_MAX, SERVICE_TIMEOUT_MS_MIN, createServiceSchema, updateServiceSchema, } from "./service.js";
const validRest = {
    name: "API",
    type: ServiceType.REST,
    url: "https://example.com/health",
};
describe("createServiceSchema", () => {
    it("accepts defaults for interval and timeout", () => {
        const result = createServiceSchema.safeParse(validRest);
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.intervalSeconds).toBe(60);
            expect(result.data.timeoutMs).toBe(10_000);
        }
    });
    it("rejects non-http(s) URLs", () => {
        const result = createServiceSchema.safeParse({
            ...validRest,
            url: "ftp://example.com",
        });
        expect(result.success).toBe(false);
    });
    it("rejects malformed URLs", () => {
        const result = createServiceSchema.safeParse({
            ...validRest,
            url: "not-a-url",
        });
        expect(result.success).toBe(false);
    });
    it("rejects interval below minimum", () => {
        const result = createServiceSchema.safeParse({
            ...validRest,
            intervalSeconds: SERVICE_INTERVAL_SECONDS_MIN - 1,
        });
        expect(result.success).toBe(false);
    });
    it("rejects timeout outside bounds", () => {
        expect(createServiceSchema.safeParse({
            ...validRest,
            timeoutMs: SERVICE_TIMEOUT_MS_MIN - 1,
        }).success).toBe(false);
        expect(createServiceSchema.safeParse({
            ...validRest,
            timeoutMs: SERVICE_TIMEOUT_MS_MAX + 1,
        }).success).toBe(false);
    });
    it("rejects timeout longer than check interval", () => {
        const result = createServiceSchema.safeParse({
            ...validRest,
            intervalSeconds: 10,
            timeoutMs: 15_000,
        });
        expect(result.success).toBe(false);
    });
});
describe("updateServiceSchema", () => {
    it("validates interval and timeout when both are provided", () => {
        const result = updateServiceSchema.safeParse({
            intervalSeconds: 10,
            timeoutMs: 20_000,
        });
        expect(result.success).toBe(false);
    });
    it("allows partial update with valid timeout only", () => {
        const result = updateServiceSchema.safeParse({ timeoutMs: 5_000 });
        expect(result.success).toBe(true);
    });
});
