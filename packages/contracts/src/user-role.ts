import { z } from "zod";

/** Roles for RBAC (AUTH-5). New sign-ups always receive `USER`. */
export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
}

export const userRoleSchema = z.enum([UserRole.USER, UserRole.ADMIN]);