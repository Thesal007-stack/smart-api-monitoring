import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { isSensitiveHeaderName } from './sensitive-headers.js';
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
export const ENCRYPTED_VALUE_PREFIX = 'enc:v1:';
let cachedKey = null;
export function resetCredentialsKeyCacheForTests() {
    cachedKey = null;
}
export function getCredentialsKey() {
    if (cachedKey) {
        return cachedKey;
    }
    const raw = process.env.CREDENTIALS_KEY?.trim();
    if (!raw) {
        throw new Error('CREDENTIALS_KEY must be set to encrypt monitored service headers');
    }
    cachedKey = createHash('sha256').update(raw, 'utf8').digest();
    return cachedKey;
}
export function isEncryptedValue(value) {
    return value.startsWith(ENCRYPTED_VALUE_PREFIX);
}
export function encryptString(plaintext, key) {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, key, iv);
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    const payload = Buffer.concat([iv, ciphertext, authTag]);
    return `${ENCRYPTED_VALUE_PREFIX}${payload.toString('base64url')}`;
}
export function decryptString(stored, key) {
    if (!isEncryptedValue(stored)) {
        return stored;
    }
    const payload = Buffer.from(stored.slice(ENCRYPTED_VALUE_PREFIX.length), 'base64url');
    const iv = payload.subarray(0, IV_LENGTH);
    const authTag = payload.subarray(payload.length - AUTH_TAG_LENGTH);
    const ciphertext = payload.subarray(IV_LENGTH, payload.length - AUTH_TAG_LENGTH);
    const decipher = createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
export function encryptSensitiveHeaderValues(headers, key = getCredentialsKey()) {
    if (headers === null) {
        return null;
    }
    const out = {};
    for (const [name, value] of Object.entries(headers)) {
        if (isSensitiveHeaderName(name)) {
            out[name] = isEncryptedValue(value) ? value : encryptString(value, key);
        }
        else {
            out[name] = value;
        }
    }
    return out;
}
export function decryptSensitiveHeaderValues(headers, key = getCredentialsKey()) {
    if (headers === null) {
        return null;
    }
    const out = {};
    for (const [name, value] of Object.entries(headers)) {
        if (isSensitiveHeaderName(name) && isEncryptedValue(value)) {
            out[name] = decryptString(value, key);
        }
        else {
            out[name] = value;
        }
    }
    return out;
}
//# sourceMappingURL=credentials-crypto.js.map