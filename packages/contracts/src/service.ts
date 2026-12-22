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
export const SERVICE_TIMEOUT_MS_DEFAULT = 10_000;

const headersSchema = z.record(z.string(), z.string());

const serviceNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(200, "Name must be at most 200 characters");

const serviceUrlSchema = z.string().trim().min(1, "URL is required");

const serviceBodySchema = z.string().max(1_000_000);

const intervalSecondsSchema = z
  .number()
  .int()
  .positive("Interval must be a positive number of seconds");

const timeoutMsSchema = z
  .number()
  .int()
  .positive("Timeout must be a positive number of milliseconds");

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
  .superRefine((data, ctx) => assertProbeFields(data, ctx));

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
      return;
    }
    if (data.graphqlQuery !== undefined) {
      assertProbeFields(
        { type: ServiceType.GRAPHQL, graphqlQuery: data.graphqlQuery },
        ctx,
      );
    }
  });

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type HttpMethod = z.infer<typeof httpMethodSchema>;