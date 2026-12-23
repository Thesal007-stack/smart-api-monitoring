import { decryptString, getCredentialsKey, isEncryptedValue, } from '../../../shared/credentials-crypto.js';
export function resolveTelegramBotToken(channelTokenEncrypted, envBotToken) {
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
//# sourceMappingURL=telegram-bot-token.js.map