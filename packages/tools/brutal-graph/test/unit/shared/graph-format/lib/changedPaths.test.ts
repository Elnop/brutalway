import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changedPaths } from '#src/shared/graph-format/lib/changedPaths.ts';

function reader(files: Record<string, string>) {
  return { read: (path: string) => Promise.resolve(files[path] ?? null) };
}

describe('changedPaths', () => {
  it('lists the paths whose content differs, following renames, and skips new files', async () => {
    const base = reader({ 'a.ts': '1', 'old.ts': 'x', 'same.ts': 's' });
    const head = reader({ 'a.ts': '2', 'renamed.ts': 'y', 'same.ts': 's', 'new.ts': 'n' });
    const paths = ['same.ts', 'renamed.ts', 'a.ts', 'new.ts'];
    const changed = await changedPaths(base, head, paths, [{ from: 'old.ts', to: 'renamed.ts' }]);
    assert.deepEqual(changed, ['a.ts', 'renamed.ts']);
  });

  it('keeps a pure rename out of the list', async () => {
    const base = reader({ 'old.ts': 'x' });
    const head = reader({ 'renamed.ts': 'x' });
    const renames = [{ from: 'old.ts', to: 'renamed.ts' }];
    assert.deepEqual(await changedPaths(base, head, ['renamed.ts'], renames), []);
  });
});
