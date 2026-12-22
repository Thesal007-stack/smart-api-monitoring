import { z } from "zod";
/** Roles for RBAC (AUTH-5). New sign-ups always receive `USER`. */
export declare enum UserRole {
    USER = "USER",
    ADMIN = "ADMIN"
}
export declare const userRoleSchema: z.ZodEnum<{
    USER: UserRole.USER;
    ADMIN: UserRole.ADMIN;
}>;
