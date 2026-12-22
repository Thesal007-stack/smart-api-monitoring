import { z } from "zod";
/** Roles for RBAC (AUTH-5). New sign-ups always receive `USER`. */
export var UserRole;
(function (UserRole) {
    UserRole["USER"] = "USER";
    UserRole["ADMIN"] = "ADMIN";
})(UserRole || (UserRole = {}));
export const userRoleSchema = z.enum([UserRole.USER, UserRole.ADMIN]);
