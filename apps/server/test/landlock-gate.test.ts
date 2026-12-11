import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

test('native startup requires Landlock ABI >= 3 unless explicitly waived', () => {
  const source = readFileSync(fileURLToPath(new URL('../src/main.ts', import.meta.url)), 'utf8');
  assert.match(source, /PROXY_ALLOW_NO_LANDLOCK/);
  assert.match(source, /landlock < 3/);
  assert.match(source, /process\.exit\(1\)/);
});
