import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// main.cjs needs Electron; assert the hardening allowlist is shared by both open handlers.
test('link:open and external:open share the https allowlist helper', () => {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../electron/main.cjs'), 'utf8');
  assert.match(source, /function allowedExternalHttps\(url\)/);
  assert.match(source, /handle\('external:open'[\s\S]*allowedExternalHttps\(url\)/);
  assert.match(source, /handle\('link:open'[\s\S]*allowedExternalHttps\(url\)/);
  assert.match(source, /Hardening: same allowlist as external:open/);
});
