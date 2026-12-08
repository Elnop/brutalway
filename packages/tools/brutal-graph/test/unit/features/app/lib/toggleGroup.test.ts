import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toggleGroup } from '#src/features/app/lib/toggleGroup.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

describe('toggleGroup', () => {
  it('opens on the importers side into by', () => {
    const next = toggleGroup(hotStart(), { side: 'in', key: 'lib' }, true);
    assert.deepEqual(next, { ...hotStart(), by: ['lib'] });
  });

  it('opens on the imports side into imp', () => {
    const next = toggleGroup(hotStart(), { side: 'out', key: 'lib' }, true);
    assert.deepEqual(next, { ...hotStart(), imp: ['lib'] });
  });

  it('does not open a group twice', () => {
    const opened = { ...hotStart(), by: ['lib', 'app'] };
    assert.deepEqual(toggleGroup(opened, { side: 'in', key: 'lib' }, true).by, ['app', 'lib']);
  });

  it('closes only the named group of the named side', () => {
    const opened = { ...hotStart(), by: ['lib', 'app'], imp: ['lib'] };
    const next = toggleGroup(opened, { side: 'in', key: 'lib' }, false);
    assert.deepEqual(next, { ...hotStart(), by: ['app'], imp: ['lib'] });
  });
});
