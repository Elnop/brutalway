import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isRecord } from '#src/shared/features/is-record/isRecord.ts';

export function removeKnipEntries(dir: string, removed: string[]): void {
  if (removed.length === 0) return;
  const path = join(dir, 'knip.json');
  const config: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isRecord(config)) throw new Error('knip.json is not an object');
  const entries: unknown = config['entry'];
  if (!Array.isArray(entries)) throw new Error('knip.json has no entry list');
  for (const entry of removed) {
    if (!entries.includes(entry)) throw new Error(`knip.json has no entry ${entry}`);
  }
  const kept = entries.filter((entry) => !removed.includes(String(entry)));
  if (kept.length === 0) delete config['entry'];
  else config['entry'] = kept;
  writeFileSync(path, `${JSON.stringify(config, null, 2)}\n`);
}
