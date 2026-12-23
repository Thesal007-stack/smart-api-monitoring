export function createGraphqlContext(input) {
    if (input.req) {
        return { req: input.req, res: input.res };
    }
    const authorization = readConnectionAuthorization(input.connectionParams ?? {});
    const req = {
        headers: {
            ...(authorization ? { authorization } : {}),
        },
    };
    return { req };
}
export function readConnectionAuthorization(params) {
    const raw = params.authorization ?? params.Authorization;
    if (typeof raw !== 'string' || raw.length === 0) {
        return undefined;
    }
    return raw;
}
export function isBearerAuthorizationHeader(value) {
    return typeof value === 'string' && value.startsWith('Bearer ');
}
//# sourceMappingURL=graphql-context.js.map