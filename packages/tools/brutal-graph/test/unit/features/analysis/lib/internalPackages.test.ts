import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { internalPackages } from '#src/features/analysis/lib/internalPackages.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import { fixtureProjects } from '#test/support/lib/fixtureProjects.ts';

function project(path: string, name: string | null): Project {
  return { path, name, tsconfigPath: null, packageJson: name === null ? null : { name } };
}

describe('internalPackages', () => {
  it('maps every named package of the fixture to its project', async () => {
    const { projects } = await fixtureProjects();
    const packages = internalPackages(projects);
    assert.deepEqual(
      [...packages].map(([name, found]) => [name, found.path]),
      [
        ['web', 'apps/web'],
        ['@acme/core', 'libs/core'],
      ],
    );
  });

  it('keeps the first project when two share a name', () => {
    const packages = internalPackages([
      project('a', 'dup'),
      project('b', 'dup'),
      project('', null),
    ]);
    assert.deepEqual(
      [...packages].map(([name, found]) => [name, found.path]),
      [['dup', 'a']],
    );
  });
});
