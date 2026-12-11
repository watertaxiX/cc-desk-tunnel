import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { sweepSshTemps } from '../electron/sweep-ssh-temps.mjs';

test('sweepSshTemps removes only aged cc-keys / cc-desk-tunnel-ssh directories', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'sweep-ssh-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const oldKeys = join(root, 'cc-keys-old');
  const newKeys = join(root, 'cc-keys-new');
  const oldSsh = join(root, 'cc-desk-tunnel-ssh-old');
  const other = join(root, 'other-temp');
  for (const path of [oldKeys, newKeys, oldSsh, other]) {
    mkdirSync(path);
    writeFileSync(join(path, 'marker'), 'x');
  }
  const past = Date.now() / 1000 - 2 * 60 * 60;
  utimesSync(oldKeys, past, past);
  utimesSync(oldSsh, past, past);
  const removed = await sweepSshTemps({ directory: root, maxAgeMs: 60 * 60 * 1000 });
  assert.deepEqual(removed.sort(), ['cc-desk-tunnel-ssh-old', 'cc-keys-old']);
  assert.deepEqual(readdirSync(root).sort(), ['cc-keys-new', 'other-temp']);
});
