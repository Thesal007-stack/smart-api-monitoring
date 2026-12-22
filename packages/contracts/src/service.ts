import { z } from "zod";
import { ServiceType, serviceTypeSchema } from "./service-type.js";

/** HTTP verbs supported for REST probes. */
export const httpMethodSchema = z.enum([
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
]);

export const SERVICE_INTERVAL_SECONDS_DEFAULT = 60;
export const SERVICE_INTERVAL_SECONDS_MIN = 10;
export const SERVICE_INTERVAL_SECONDS_MAX = 86_400;

export const SERVICE_TIMEOUT_MS_DEFAULT = 10_000;
export const SERVICE_TIMEOUT_MS_MIN = 1_000;
export const SERVICE_TIMEOUT_MS_MAX = 120_000;

const headersSchema = z.record(z.string(), z.string());

const serviceNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(200, "Name must be at most 200 characters");

function isHttpOrHttpsUrl(value: string): boolean {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

const serviceUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .refine(isHttpOrHttpsUrl, "URL must be a valid http or https URL");

const serviceBodySchema = z.string().max(1_000_000);

const intervalSecondsSchema = z
  .number()
  .int()
  .min(
    SERVICE_INTERVAL_SECONDS_MIN,
    `Interval must be at least ${SERVICE_INTERVAL_SECONDS_MIN} seconds`,
  )
  .max(
    SERVICE_INTERVAL_SECONDS_MAX,
    `Interval must be at most ${SERVICE_INTERVAL_SECONDS_MAX} seconds`,
  );

const timeoutMsSchema = z
  .number()
  .int()
  .min(SERVICE_TIMEOUT_MS_MIN, `Timeout must be at least ${SERVICE_TIMEOUT_MS_MIN} ms`)
  .max(SERVICE_TIMEOUT_MS_MAX, `Timeout must be at most ${SERVICE_TIMEOUT_MS_MAX} ms`);

type ProbeShape = {
  type: ServiceType;
  graphqlQuery?: string | null;
};

function assertProbeFields(data: ProbeShape, ctx: z.RefinementCtx): void {
  if (data.type === ServiceType.GRAPHQL) {
    const query = data.graphqlQuery?.trim();
    if (!query) {
      ctx.addIssue({
        code: "custom",
        path: ["graphqlQuery"],
        message: "GraphQL query is required when type is GRAPHQL",
      });
    }
  }
}

function assertTimeoutWithinInterval(
  intervalSeconds: number,
  timeoutMs: number,
  ctx: z.RefinementCtx,
): void {
  if (timeoutMs > intervalSeconds * 1000) {
    ctx.addIssue({
      code: "custom",
      path: ["timeoutMs"],
      message: "Timeout must not exceed the check interval",
    });
  }
}

const createServiceFields = {
  name: serviceNameSchema,
  type: serviceTypeSchema,
  url: serviceUrlSchema,
  method: httpMethodSchema.default("GET"),
  headers: headersSchema.nullish(),
  body: serviceBodySchema.nullish(),
  graphqlQuery: z.string().trim().max(500_000).nullish(),
  intervalSeconds: intervalSecondsSchema.default(SERVICE_INTERVAL_SECONDS_DEFAULT),
  timeoutMs: timeoutMsSchema.default(SERVICE_TIMEOUT_MS_DEFAULT),
  isActive: z.boolean().default(true),
} as const;

export const createServiceSchema = z
  .object(createServiceFields)
  .superRefine((data, ctx) => {
    assertProbeFields(data, ctx);
    assertTimeoutWithinInterval(data.intervalSeconds, data.timeoutMs, ctx);
  });

export const updateServiceSchema = z
  .object({
    name: serviceNameSchema.optional(),
    type: serviceTypeSchema.optional(),
    url: serviceUrlSchema.optional(),
    method: httpMethodSchema.optional(),
    headers: headersSchema.nullish().optional(),
    body: serviceBodySchema.nullish().optional(),
    graphqlQuery: z.string().trim().max(500_000).nullish().optional(),
    intervalSeconds: intervalSecondsSchema.optional(),
    timeoutMs: timeoutMsSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      Object.values(data).some((value) => value !== undefined),
    { message: "At least one field must be provided for update" },
  )
  .superRefine((data, ctx) => {
    if (data.type === ServiceType.GRAPHQL) {
      assertProbeFields(
        { type: ServiceType.GRAPHQL, graphqlQuery: data.graphqlQuery },
        ctx,
      );
    } else if (data.graphqlQuery !== undefined) {
      assertProbeFields(
        { type: ServiceType.GRAPHQL, graphqlQuery: data.graphqlQuery },
        ctx,
      );
    }

    if (
      data.intervalSeconds !== undefined &&
      data.timeoutMs !== undefined
    ) {
      assertTimeoutWithinInterval(data.intervalSeconds, data.timeoutMs, ctx);
    }
  });

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type HttpMethod = z.infer<typeof httpMethodSchema>;