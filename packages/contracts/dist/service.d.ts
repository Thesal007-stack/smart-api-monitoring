import { z } from "zod";
import { ServiceType } from "./service-type.js";
/** HTTP verbs supported for REST probes. */
export declare const httpMethodSchema: z.ZodEnum<{
    GET: "GET";
    POST: "POST";
    PUT: "PUT";
    PATCH: "PATCH";
    DELETE: "DELETE";
    HEAD: "HEAD";
    OPTIONS: "OPTIONS";
}>;
export declare const SERVICE_INTERVAL_SECONDS_DEFAULT = 60;
export declare const SERVICE_INTERVAL_SECONDS_MIN = 10;
export declare const SERVICE_INTERVAL_SECONDS_MAX = 86400;
export declare const SERVICE_TIMEOUT_MS_DEFAULT = 10000;
export declare const SERVICE_TIMEOUT_MS_MIN = 1000;
export declare const SERVICE_TIMEOUT_MS_MAX = 120000;
export declare const createServiceSchema: z.ZodObject<{
    name: z.ZodString;
    type: z.ZodEnum<{
        REST: ServiceType.REST;
        GRAPHQL: ServiceType.GRAPHQL;
    }>;
    url: z.ZodString;
    method: z.ZodDefault<z.ZodEnum<{
        GET: "GET";
        POST: "POST";
        PUT: "PUT";
        PATCH: "PATCH";
        DELETE: "DELETE";
        HEAD: "HEAD";
        OPTIONS: "OPTIONS";
    }>>;
    headers: z.ZodOptional<z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodString>>>;
    body: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    graphqlQuery: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    intervalSeconds: z.ZodDefault<z.ZodNumber>;
    timeoutMs: z.ZodDefault<z.ZodNumber>;
    isActive: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const updateServiceSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<{
        REST: ServiceType.REST;
        GRAPHQL: ServiceType.GRAPHQL;
    }>>;
    url: z.ZodOptional<z.ZodString>;
    method: z.ZodOptional<z.ZodEnum<{
        GET: "GET";
        POST: "POST";
        PUT: "PUT";
        PATCH: "PATCH";
        DELETE: "DELETE";
        HEAD: "HEAD";
        OPTIONS: "OPTIONS";
    }>>;
    headers: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodString>>>>;
    body: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    graphqlQuery: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    intervalSeconds: z.ZodOptional<z.ZodNumber>;
    timeoutMs: z.ZodOptional<z.ZodNumber>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type HttpMethod = z.infer<typeof httpMethodSchema>;
