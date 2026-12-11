import assert from 'node:assert/strict';
import type { IncomingMessage } from 'node:http';
import { test } from 'node:test';
import {
  DEFAULT_TRUSTED_PROXIES,
  clientAddress,
  normalizeClientIp,
  parseTrustedProxies,
  peerIsTrustedProxy,
} from '../src/client-address.ts';

const requestAt = (source: string, forward?: string) =>
  ({
    socket: { remoteAddress: source },
    headers: forward === undefined ? {} : { 'x-real-ip': forward },
  }) as unknown as IncomingMessage;

test('trusted proxy list defaults to loopback and accepts an explicit none', () => {
  assert.deepEqual(parseTrustedProxies(undefined), DEFAULT_TRUSTED_PROXIES);
  assert.deepEqual(parseTrustedProxies(''), DEFAULT_TRUSTED_PROXIES);
  assert.deepEqual(parseTrustedProxies('none'), []);
  assert.deepEqual(parseTrustedProxies('192.0.2.10, 2001:db8::1'), ['192.0.2.10', '2001:db8::1']);
  assert.equal(normalizeClientIp('::ffff:127.0.0.1'), '127.0.0.1');
  assert.equal(peerIsTrustedProxy('127.0.0.1', DEFAULT_TRUSTED_PROXIES), true);
  assert.equal(peerIsTrustedProxy('198.51.100.1', DEFAULT_TRUSTED_PROXIES), false);
});

test('X-Real-IP is ignored unless the TCP peer is on the allowlist', () => {
  const trusted = parseTrustedProxies('127.0.0.1');
  assert.equal(clientAddress(requestAt('198.51.100.9', '203.0.113.1'), trusted, true), '198.51.100.9');
  assert.equal(clientAddress(requestAt('127.0.0.1', '203.0.113.1'), trusted, true), '203.0.113.1');
  assert.equal(clientAddress(requestAt('127.0.0.1', '203.0.113.1'), trusted, false), '127.0.0.1');
  assert.equal(clientAddress(requestAt('127.0.0.1', 'not-an-ip'), trusted, true), '127.0.0.1');
});
