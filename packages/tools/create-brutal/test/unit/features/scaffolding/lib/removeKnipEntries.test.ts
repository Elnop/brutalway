import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { removeKnipEntries } from '#src/features/scaffolding/lib/removeKnipEntries.ts';

function knipIn(config: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), 'knip-entries-'));
  writeFileSync(join(dir, 'knip.json'), JSON.stringify(config));
  return dir;
}

function entriesOf(dir: string): unknown {
  const config: { entry?: unknown } = JSON.parse(readFileSync(join(dir, 'knip.json'), 'utf8'));
  return config.entry;
}

describe('removeKnipEntries', () => {
  it('removes the given entries and keeps the others in order', () => {
    const dir = knipIn({ entry: ['a.ts', 'b.ts', 'c.ts'], project: ['src/**'] });
    removeKnipEntries(dir, ['b.ts']);
    assert.deepEqual(entriesOf(dir), ['a.ts', 'c.ts']);
  });

  it('drops the entry key when no entry is left, and tolerates a repeated entry', () => {
    const dir = knipIn({ entry: ['a.ts'], project: ['src/**'] });
    removeKnipEntries(dir, ['a.ts', 'a.ts']);
    assert.equal(entriesOf(dir), undefined);
  });

  it('leaves knip.json alone when nothing is removed', () => {
    const dir = knipIn({ project: ['src/**'] });
    removeKnipEntries(dir, []);
    assert.equal(entriesOf(dir), undefined);
  });

  it('refuses an entry that knip.json does not list', () => {
    const dir = knipIn({ entry: ['a.ts'] });
    assert.throws(() => removeKnipEntries(dir, ['z.ts']), {
      message: 'knip.json has no entry z.ts',
    });
  });
});
