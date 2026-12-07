import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportTitle } from '#src/features/app/lib/exportTitle.ts';

describe('exportTitle', () => {
  it('is the project name alone at the root', () => {
    assert.equal(exportTitle([{ path: '', label: 'brutalway', current: true }]), 'brutalway');
  });

  it('follows the breadcrumb down to the current folder', () => {
    assert.equal(
      exportTitle([
        { path: '', label: 'brutalway', current: false },
        { path: 'apps', label: 'apps', current: false },
        { path: 'apps/web', label: 'web', current: true },
      ]),
      'brutalway / apps / web',
    );
  });

  it('adds the context of a comparison after the path', () => {
    assert.equal(
      exportTitle([{ path: '', label: 'brutalway', current: true }], 'PR #12'),
      'brutalway · PR #12',
    );
  });
});
