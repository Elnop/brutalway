import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findProjects } from '#src/features/analysis/lib/findProjects.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';
import { fixtureFs } from '#test/support/lib/fixtureFs.ts';

describe('findProjects', () => {
  it('finds the root, libs/core and apps/web', async () => {
    const projects = await findProjects(await fixtureFs());
    assert.deepEqual(
      projects.map((project) => [project.path, project.name]),
      [
        ['', null],
        ['apps/web', 'web'],
        ['libs/core', '@acme/core'],
      ],
    );
  });

  it('treats the repo root as a project when it has no package.json', async () => {
    const projects = await findProjects(stubSourceFs({ 'a.ts': '' }));
    assert.deepEqual(projects, [{ path: '', name: null, tsconfigPath: null, packageJson: null }]);
  });

  it('picks apps/web/tsconfig.json', async () => {
    const projects = await findProjects(await fixtureFs());
    const web = projects.find((project) => project.path === 'apps/web');
    assert.equal(web?.tsconfigPath, 'apps/web/tsconfig.json');
  });

  it('falls back on the first tsconfig.*.json that declares paths', async () => {
    const fs = stubSourceFs({
      'tsconfig.build.json': '{ "compilerOptions": {} }',
      'tsconfig.app.json': '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
    });
    const [root] = await findProjects(fs);
    assert.equal(root?.tsconfigPath, 'tsconfig.app.json');
  });

  it('ignores package.json inside node_modules', async () => {
    const fs = stubSourceFs({ 'node_modules/x/package.json': '{"name":"x"}', 'a.ts': '' });
    const projects = await findProjects(fs);
    assert.deepEqual(
      projects.map((project) => project.path),
      [''],
    );
  });
});
