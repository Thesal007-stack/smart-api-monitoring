import { z } from "zod";
export declare enum ServiceType {
    REST = "REST",
    GRAPHQL = "GRAPHQL"
}
export declare const serviceTypeSchema: z.ZodEnum<{
    REST: ServiceType.REST;
    GRAPHQL: ServiceType.GRAPHQL;
}>;
