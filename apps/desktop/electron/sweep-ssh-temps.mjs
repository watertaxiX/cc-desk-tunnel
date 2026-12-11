import { readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Hardening H7: after a hard kill, Windows/POSIX SSH key scratch dirs can linger under the
// system temp directory. Sweep known prefixes that are older than `maxAgeMs` (default 1 hour).
const PATTERNS = [/^cc-keys-/, /^cc-desk-tunnel-ssh-/];

export async function sweepSshTemps({
  directory = tmpdir(),
  maxAgeMs = 60 * 60 * 1000,
  now = Date.now(),
  remove = (path) => rm(path, { recursive: true, force: true }),
} = {}) {
  const removed = [];
  for (const entry of await readdir(directory, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isDirectory() || !PATTERNS.some((pattern) => pattern.test(entry.name))) continue;
    const path = join(directory, entry.name);
    const info = await stat(path).catch(() => null);
    if (!info || now - info.mtimeMs < maxAgeMs) continue;
    await remove(path).catch(() => {});
    removed.push(entry.name);
  }
  return removed;
}
