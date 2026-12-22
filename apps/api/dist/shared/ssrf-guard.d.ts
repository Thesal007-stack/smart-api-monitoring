export declare class SsrfBlockedError extends Error {
    readonly code: "SSRF_BLOCKED";
    constructor(message: string);
}
export declare class SsrfGuard {
    static assertAllowedProbeUrl(urlString: string): URL;
    static assertAllowedProbeUrlResolved(urlString: string): Promise<URL>;
}
