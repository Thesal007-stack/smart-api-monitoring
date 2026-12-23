import type { ValueTransformer } from 'typeorm';
import { decryptSensitiveHeaderValues, encryptSensitiveHeaderValues } from './credentials-crypto.js';

/** Encrypt sensitive header values when persisting; decrypt when loading entities. */
export const serviceHeadersTransformer: ValueTransformer = {
  to(headers: Record<string, string> | null | undefined): Record<string, string> | null {
    if (headers == null) {
      return null;
    }
    return encryptSensitiveHeaderValues(headers);
  },
  from(headers: Record<string, string> | null | undefined): Record<string, string> | null {
    if (headers == null) {
      return null;
    }
    return decryptSensitiveHeaderValues(headers);
  },
};