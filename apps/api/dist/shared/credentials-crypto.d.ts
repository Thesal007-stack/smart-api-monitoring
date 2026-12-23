export declare const ENCRYPTED_VALUE_PREFIX = "enc:v1:";
export declare function resetCredentialsKeyCacheForTests(): void;
export declare function getCredentialsKey(): Buffer;
export declare function isEncryptedValue(value: string): boolean;
export declare function encryptString(plaintext: string, key: Buffer): string;
export declare function decryptString(stored: string, key: Buffer): string;
export declare function encryptSensitiveHeaderValues(headers: Record<string, string> | null, key?: Buffer): Record<string, string> | null;
export declare function decryptSensitiveHeaderValues(headers: Record<string, string> | null, key?: Buffer): Record<string, string> | null;
