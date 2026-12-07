import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportFileName } from '#src/features/app/lib/exportFileName.ts';

describe('exportFileName', () => {
  it('names the project and the view', () => {
    assert.equal(
      exportFileName({ project: 'brutalway', view: 'simple', cwd: '' }, 'svg'),
      'brutalway-simple.svg',
    );
  });

  it('adds the current folder', () => {
    assert.equal(
      exportFileName({ project: 'brutalway', view: 'simple', cwd: 'apps/web' }, 'png'),
      'brutalway-simple-apps-web.png',
    );
  });

  it('sanitizes unsafe characters', () => {
    assert.equal(
      exportFileName({ project: ' my repo: v2/æ ', view: 'simple', cwd: '' }, 'svg'),
      'my-repo-v2-simple.svg',
    );
  });

  it('falls back to a default project name', () => {
    assert.equal(
      exportFileName({ project: '///', view: 'simple', cwd: '' }, 'svg'),
      'graph-simple.svg',
    );
  });

  it('strips diacritics', () => {
    assert.equal(
      exportFileName({ project: 'café Ünï', view: 'simple', cwd: 'src/été' }, 'svg'),
      'cafe-Uni-simple-src-ete.svg',
    );
  });

  it('adds the context of a comparison', () => {
    assert.equal(
      exportFileName({ project: 'repo', view: 'changes', cwd: '', context: 'PR #12' }, 'svg'),
      'repo-changes-PR-12.svg',
    );
  });
});
