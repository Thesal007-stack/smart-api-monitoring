import { z } from "zod";
export var ServiceType;
(function (ServiceType) {
    ServiceType["REST"] = "REST";
    ServiceType["GRAPHQL"] = "GRAPHQL";
})(ServiceType || (ServiceType = {}));
export const serviceTypeSchema = z.enum([ServiceType.REST, ServiceType.GRAPHQL]);
