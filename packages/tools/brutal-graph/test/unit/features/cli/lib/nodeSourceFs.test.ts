import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';

const created: string[] = [];

async function makeFolder(files: Record<string, string>): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-'));
  created.push(root);
  for (const [path, content] of Object.entries(files)) {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}

after(async () => {
  await Promise.all(created.map((root) => rm(root, { recursive: true, force: true })));
});

describe('nodeSourceFs', () => {
  it('walks a temp folder without git and skips node_modules', async () => {
    const root = await makeFolder({
      'a.ts': 'export const a = 1;',
      'src/b.ts': 'export const b = 2;',
      'node_modules/x/index.js': '',
      'dist/out.js': '',
      'package.json': '{}',
    });
    const fs = await nodeSourceFs(root);
    assert.equal(fs.root, root);
    assert.deepEqual(fs.paths.toSorted(), ['a.ts', 'package.json', 'src/b.ts']);
    assert.equal(await fs.read('src/b.ts'), 'export const b = 2;');
    assert.equal(await fs.read('missing.ts'), null);
  });

  it('uses git ls-files inside a work tree and honours .gitignore', async () => {
    const root = await makeFolder({
      'a.ts': '',
      'ignored/c.ts': '',
      'untracked.ts': '',
      '.gitignore': 'ignored\n',
    });
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    execFileSync('git', ['add', 'a.ts', '.gitignore'], { cwd: root });
    const fs = await nodeSourceFs(root);
    assert.deepEqual(fs.paths.toSorted(), ['.gitignore', 'a.ts', 'untracked.ts']);
  });

  it('refuses to list or read a symlink whose target leaves the root', async () => {
    const outside = await makeFolder({ 'secret.ts': 'export const secret = 1;' });
    const root = await makeFolder({ 'a.ts': 'export const a = 1;' });
    await symlink(join(outside, 'secret.ts'), join(root, 'leak.ts'));
    await symlink(join(root, 'a.ts'), join(root, 'alias.ts'));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    const fs = await nodeSourceFs(root);
    assert.deepEqual(fs.paths.toSorted(), ['a.ts', 'alias.ts']);
    assert.equal(await fs.read('leak.ts'), null);
    assert.equal(await fs.read('alias.ts'), 'export const a = 1;');
  });
});
