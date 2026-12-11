import { isIP } from 'node:net';
import type { IncomingMessage } from 'node:http';

// Loopback peers are the usual reverse-proxy (nginx on the same host). Anything else must be listed
// explicitly in PROXY_TRUSTED_PROXIES; an empty allowlist (`none`) trusts no X-Real-IP at all.
export const DEFAULT_TRUSTED_PROXIES = ['127.0.0.1', '::1'];

export function normalizeClientIp(address: string) {
  if (address.startsWith('::ffff:') && isIP(address.slice(7)) === 4) return address.slice(7);
  if (isIP(address) === 6) {
    try {
      return new URL(`http://[${address}]`).hostname.slice(1, -1);
    } catch {
      return address;
    }
  }
  return address;
}

export function parseTrustedProxies(value: string | undefined) {
  if (value === undefined || value.trim() === '') return [...DEFAULT_TRUSTED_PROXIES];
  if (value.trim().toLowerCase() === 'none') return [];
  return [
    ...new Set(
      value
        .split(',')
        .map((part) => normalizeClientIp(part.trim()))
        .filter((part) => part && isIP(part)),
    ),
  ];
}

// Honor X-Real-IP only when the TCP peer is on the trusted-proxy allowlist. Reverse-proxy mode alone
// is not enough: a misbound public port would otherwise let anyone pick a throttle bucket.
export function clientAddress(
  request: IncomingMessage,
  trustedProxies: string[],
  trustForwarded: boolean,
) {
  const remote = normalizeClientIp(request.socket.remoteAddress ?? 'unknown');
  const forwarded = request.headers['x-real-ip'];
  if (
    trustForwarded &&
    trustedProxies.includes(remote) &&
    typeof forwarded === 'string' &&
    isIP(forwarded)
  )
    return normalizeClientIp(forwarded);
  return remote;
}

export function peerIsTrustedProxy(remote: string, trustedProxies: string[]) {
  return trustedProxies.includes(normalizeClientIp(remote));
}
