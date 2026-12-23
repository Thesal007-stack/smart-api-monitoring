import {
  decryptString,
  getCredentialsKey,
  isEncryptedValue,
} from '../../../shared/credentials-crypto.js';

/** Platform bot token from env; per-channel token overrides when set (P6-T04). */
export function resolveTelegramBotToken(
  channelTokenEncrypted: string,
  envBotToken: string | undefined,
): string | null {
  const trimmedEnv = envBotToken?.trim();
  const stored = channelTokenEncrypted.trim();

  if (stored) {
    if (isEncryptedValue(stored)) {
      return decryptString(stored, getCredentialsKey());
    }
    return stored;
  }

  return trimmedEnv || null;
}