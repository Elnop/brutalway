import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { projectOf } from '#src/features/analysis/lib/projectOf.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';

function project(path: string): Project {
  return { path, name: null, tsconfigPath: null, packageJson: null };
}

const projects = [project(''), project('apps/web'), project('libs/core')];

describe('projectOf', () => {
  it('picks the deepest project', () => {
    assert.equal(projectOf(projects, 'apps/web/src/main.tsx').path, 'apps/web');
    assert.equal(projectOf(projects, 'libs/core/src/math.ts').path, 'libs/core');
    assert.equal(projectOf(projects, 'same/one/index.ts').path, '');
  });

  it('does not match a sibling that shares a prefix', () => {
    assert.equal(projectOf(projects, 'apps/webby/x.ts').path, '');
  });
});
