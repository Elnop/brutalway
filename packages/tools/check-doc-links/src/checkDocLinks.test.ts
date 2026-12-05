import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';

const CLI = join(import.meta.dirname, 'checkDocLinks.ts');
const REPO = 'https://github.com/Elnop/brutalway';
const OFFLINE = {
  NODE_USE_ENV_PROXY: '1',
  HTTPS_PROXY: 'http://127.0.0.1:1',
  HTTP_PROXY: 'http://127.0.0.1:1',
};

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'check-doc-links-'));
  spawnSync('git', ['init', '-q'], { cwd: root });
  spawnSync('git', ['remote', 'add', 'origin', 'git@github.com:Elnop/brutalway.git'], {
    cwd: root,
  });
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

function gone(at: string, url: string, why: string): string {
  return `${at} links to ${url}, which is gone (${why}): fix the link or remove it.`;
}

function missing(at: string, target: string): string {
  const where = `${at} links to ${target}`;
  return `${where}, which does not exist in the project: fix the link or remove it.`;
}

function run(
  cwd: string,
  env: Record<string, string> = {},
  args: string[] = [],
): { status: number | null; lines: string[] } {
  const result = spawnSync(process.execPath, [CLI, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
  return { status: result.status, lines: result.stderr.split('\n').filter((line) => line !== '') };
}

describe('check-doc-links', () => {
  it('passes when every link resolves inside the project, without a request', () => {
    const root = project({
      'package.json': JSON.stringify({ name: 'root', workspaces: ['packages/*'] }),
      'packages/a/package.json': JSON.stringify({ name: '@me/a' }),
      'docs/g.md': `[g](${REPO}/blob/main/docs/g.md) [a](https://www.npmjs.com/package/@me/a)\n`,
      'README.md':
        '[l](http://localhost:3000/) [e](https://example.com/p) `https://gone.invalid/`\n',
    });
    assert.deepEqual(run(root, OFFLINE), { status: 0, lines: [] });
  });

  it('fails on a file of the repository that is gone, with the doc and the line', () => {
    const root = project({
      'README.md': '# Title\n\n[gone](https://github.com/Elnop/brutalway/tree/main/docs/gone)\n',
    });
    assert.deepEqual(run(root, OFFLINE), {
      status: 1,
      lines: [
        gone('README.md:3', `${REPO}/tree/main/docs/gone`, 'no docs/gone in this repository'),
      ],
    });
  });

  it('skips the Markdown files ignored by git', () => {
    const root = project({
      '.gitignore': 'tmp/\n',
      'tmp/note.md': '[gone](https://github.com/Elnop/brutalway/tree/main/docs/gone)\n',
    });
    assert.deepEqual(run(root, OFFLINE), { status: 0, lines: [] });
  });

  it('leaves external links unchecked when offline, and still fails on local ones', () => {
    const root = project({
      'README.md':
        '[a](https://gone.invalid/a) [b](https://gone.invalid/b) [c](https://gone.invalid/a)\n',
      'CHANGELOG.md': '[old](https://github.com/Elnop/brutalway/tree/main/old)\n',
      'node_modules/x/README.md': '[old](https://github.com/Elnop/brutalway/tree/main/old)\n',
      'docs/b.md': '[gone](https://github.com/Elnop/brutalway/blob/main/gone.md)\n',
    });
    assert.deepEqual(run(root, OFFLINE), {
      status: 1,
      lines: [
        'check-doc-links: offline, 2 external links not checked.',
        gone('docs/b.md:1', `${REPO}/blob/main/gone.md`, 'no gone.md in this repository'),
      ],
    });
  });

  it('skips the links matching the docLinks.skip patterns of package.json', () => {
    const root = project({
      'package.json': JSON.stringify({
        docLinks: { skip: ['^https://github\\.com/Elnop/brutalway/tree/main/private/'] },
      }),
      'README.md': '[private](https://github.com/Elnop/brutalway/tree/main/private/notes)\n',
    });
    assert.deepEqual(run(root, OFFLINE), { status: 0, lines: [] });
  });

  it('keeps skipping the default patterns when docLinks.skip adds one', () => {
    const root = project({
      'package.json': JSON.stringify({ docLinks: { skip: ['^https://internal\\.'] } }),
      'README.md':
        '[l](http://localhost:3000/) [e](https://example.com/p) [i](https://internal.co.dev/)\n',
    });
    assert.deepEqual(run(root, OFFLINE), { status: 0, lines: [] });
  });

  it('fails on a relative link to a missing file, without the network', () => {
    const root = project({
      'README.md': '# Title\n\n[gone](docs/gone.md) [here](docs/here.md)\n',
      'docs/here.md': '# Here\n',
    });
    assert.deepEqual(run(root, OFFLINE), {
      status: 1,
      lines: [missing('README.md:3', 'docs/gone.md')],
    });
  });

  it('fails on a fragment that matches no heading of the target, without the network', () => {
    const root = project({
      'README.md': '[x](docs/a.md#missing)\n',
      'docs/a.md': '# A\n',
    });
    const where = 'README.md:1 links to docs/a.md#missing';
    assert.deepEqual(run(root, OFFLINE), {
      status: 1,
      lines: [`${where}, but docs/a.md has no heading or anchor #missing: fix the fragment.`],
    });
  });

  it('passes when every relative link resolves', () => {
    const root = project({
      'README.md': '# Title\n\n[here](docs/here.md) [folder](docs/) [top](#title)\n',
      'docs/here.md': '[back](../README.md)\n',
    });
    assert.deepEqual(run(root, OFFLINE), { status: 0, lines: [] });
  });

  it('with --local, reports a missing inline-code path and never requests a link', () => {
    const files = {
      'package.json': JSON.stringify({ docLinks: { pathPrefixes: ['src/'] } }),
      'README.md': 'https://gone.invalid/ [a](https://gone.invalid/a) `src/x.ts`\n',
    };
    const where = 'README.md:1 mentions src/x.ts';
    const message = `${where}, which does not exist in the project: fix the path or remove it.`;
    assert.deepEqual(run(project(files), OFFLINE, ['--local']), { status: 1, lines: [message] });
    const present = project({ ...files, 'src/x.ts': '' });
    assert.deepEqual(run(present, OFFLINE, ['--local']), { status: 0, lines: [] });
  });
});
