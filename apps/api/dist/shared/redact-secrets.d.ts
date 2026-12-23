export declare function redactSecretsInText(text: string): string;
export declare function sanitizeProbeErrorMessage(message: string | null): string | null;
export declare function redactHeadersForLog(headers: Record<string, string> | null | undefined): Record<string, string> | null;
export declare function axiosNetworkErrorCode(error: unknown): string;
