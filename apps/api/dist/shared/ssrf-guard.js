import { lookup } from 'node:dns/promises';
import { BlockList, isIPv4, isIPv6 } from 'node:net';
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);
const BLOCKED_IPV4 = new BlockList();
BLOCKED_IPV4.addSubnet('0.0.0.0', 8, 'ipv4');
BLOCKED_IPV4.addSubnet('10.0.0.0', 8, 'ipv4');
BLOCKED_IPV4.addSubnet('127.0.0.0', 8, 'ipv4');
BLOCKED_IPV4.addSubnet('169.254.0.0', 16, 'ipv4');
BLOCKED_IPV4.addSubnet('172.16.0.0', 12, 'ipv4');
BLOCKED_IPV4.addSubnet('192.168.0.0', 16, 'ipv4');
BLOCKED_IPV4.addSubnet('100.64.0.0', 10, 'ipv4');
const BLOCKED_IPV6 = new BlockList();
BLOCKED_IPV6.addSubnet('::1', 128, 'ipv6');
BLOCKED_IPV6.addSubnet('fc00::', 7, 'ipv6');
BLOCKED_IPV6.addSubnet('fe80::', 10, 'ipv6');
export class SsrfBlockedError extends Error {
    code = 'SSRF_BLOCKED';
    constructor(message) {
        super(message);
        this.name = 'SsrfBlockedError';
    }
}
export class SsrfGuard {
    static assertAllowedProbeUrl(urlString) {
        let url;
        try {
            url = new URL(urlString.trim());
        }
        catch {
            throw new SsrfBlockedError('Invalid URL');
        }
        if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
            throw new SsrfBlockedError('Only http and https URLs are allowed');
        }
        if (url.username || url.password) {
            throw new SsrfBlockedError('URL must not include credentials');
        }
        const hostname = normalizeIpHostname(url.hostname);
        if (!hostname) {
            throw new SsrfBlockedError('URL must include a hostname');
        }
        assertAllowedHostname(hostname);
        if (isIPv4(hostname) || isIPv6(hostname)) {
            assertPublicIpAddress(hostname);
        }
        return url;
    }
    static async assertAllowedProbeUrlResolved(urlString) {
        const url = this.assertAllowedProbeUrl(urlString);
        const hostname = normalizeIpHostname(url.hostname);
        if (isIPv4(hostname) || isIPv6(hostname)) {
            return url;
        }
        let records;
        try {
            records = await lookup(hostname, { all: true, verbatim: true });
        }
        catch {
            throw new SsrfBlockedError(`Could not resolve hostname: ${hostname}`);
        }
        if (records.length === 0) {
            throw new SsrfBlockedError(`Could not resolve hostname: ${hostname}`);
        }
        for (const { address } of records) {
            assertPublicIpAddress(address);
        }
        return url;
    }
}
function normalizeIpHostname(hostname) {
    if (hostname.startsWith('[') && hostname.endsWith(']')) {
        return hostname.slice(1, -1);
    }
    return hostname;
}
function assertAllowedHostname(hostname) {
    const normalized = hostname.toLowerCase().replace(/\.$/, '');
    if (normalized === 'localhost' || normalized.endsWith('.localhost')) {
        throw new SsrfBlockedError('localhost targets are not allowed');
    }
}
function assertPublicIpAddress(ip) {
    const normalized = ip.toLowerCase();
    if (normalized.startsWith('::ffff:')) {
        const embedded = normalized.slice('::ffff:'.length);
        if (isIPv4(embedded)) {
            assertPublicIpAddress(embedded);
            return;
        }
    }
    if (isIPv4(ip)) {
        if (BLOCKED_IPV4.check(ip, 'ipv4')) {
            throw new SsrfBlockedError(`Blocked private or reserved IPv4 address: ${ip}`);
        }
        return;
    }
    if (isIPv6(ip)) {
        if (BLOCKED_IPV6.check(ip, 'ipv6')) {
            throw new SsrfBlockedError(`Blocked private or reserved IPv6 address: ${ip}`);
        }
        return;
    }
    throw new SsrfBlockedError(`Unrecognized IP address: ${ip}`);
}
//# sourceMappingURL=ssrf-guard.js.map