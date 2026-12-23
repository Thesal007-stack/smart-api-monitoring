import { decryptSensitiveHeaderValues, encryptSensitiveHeaderValues } from './credentials-crypto.js';
export const serviceHeadersTransformer = {
    to(headers) {
        if (headers == null) {
            return null;
        }
        return encryptSensitiveHeaderValues(headers);
    },
    from(headers) {
        if (headers == null) {
            return null;
        }
        return decryptSensitiveHeaderValues(headers);
    },
};
//# sourceMappingURL=service-headers.transformer.js.map