const SENSITIVE_HEADER_NAMES = new Set([
    'authorization',
    'proxy-authorization',
    'cookie',
    'set-cookie',
    'x-api-key',
    'api-key',
    'x-auth-token',
    'x-access-token',
]);
export function isSensitiveHeaderName(name) {
    const lower = name.toLowerCase();
    if (SENSITIVE_HEADER_NAMES.has(lower)) {
        return true;
    }
    return lower.includes('secret') || lower.includes('password') || lower.endsWith('-token');
}
//# sourceMappingURL=sensitive-headers.js.map