import { describe, expect, it, beforeEach } from 'vitest';
import {
  decryptSensitiveHeaderValues,
  decryptString,
  encryptSensitiveHeaderValues,
  encryptString,
  ENCRYPTED_VALUE_PREFIX,
  getCredentialsKey,
  isEncryptedValue,
  resetCredentialsKeyCacheForTests,
} from './credentials-crypto.js';

describe('credentials-crypto', () => {
  beforeEach(() => {
    process.env.CREDENTIALS_KEY = 'unit-test-credentials-key';
    resetCredentialsKeyCacheForTests();
  });

  it('encryptString round-trips', () => {
    const key = getCredentialsKey();
    const encrypted = encryptString('Bearer secret-token', key);
    expect(isEncryptedValue(encrypted)).toBe(true);
    expect(decryptString(encrypted, key)).toBe('Bearer secret-token');
  });

  it('encrypts only sensitive header names for storage', () => {
    const key = getCredentialsKey();
    const stored = encryptSensitiveHeaderValues(
      {
        Authorization: 'Bearer x',
        'X-Trace': 'abc',
      },
      key,
    );

    expect(stored).not.toBeNull();
    expect(stored!['X-Trace']).toBe('abc');
    expect(stored!.Authorization.startsWith(ENCRYPTED_VALUE_PREFIX)).toBe(true);
    expect(decryptSensitiveHeaderValues(stored, key)).toEqual({
      Authorization: 'Bearer x',
      'X-Trace': 'abc',
    });
  });

  it('decryptString returns legacy plaintext values', () => {
    const key = getCredentialsKey();
    expect(decryptString('Bearer plain', key)).toBe('Bearer plain');
  });
});