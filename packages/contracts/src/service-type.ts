import { z } from "zod";

export enum ServiceType {
  REST = "REST",
  GRAPHQL = "GRAPHQL",
}

export const serviceTypeSchema = z.enum([ServiceType.REST, ServiceType.GRAPHQL]);