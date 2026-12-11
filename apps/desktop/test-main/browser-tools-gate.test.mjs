import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

test('built-in browser MCP requires CCDT_BROWSER_TOOLS=1', () => {
  const source = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../electron/browser.mjs'),
    'utf8',
  );
  assert.match(source, /CCDT_BROWSER_TOOLS === '1'/);
  assert.match(source, /browserToolsAllowed/);
});
