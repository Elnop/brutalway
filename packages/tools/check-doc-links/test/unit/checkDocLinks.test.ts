import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const CLI = fileURLToPath(import.meta.resolve('#src/checkDocLinks.ts'));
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

const KNOWN = '.check-doc-links-known-violations.json';
const WRITE = ['--write-known-violations'];
const SHRINK = ['--shrink-known-violations'];
const hint = 'run check-doc-links with --shrink-known-violations';

function twoBroken(): string {
  return project({ 'README.md': '[a](gone.md)\n[b](gone.md)\n' });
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
    const missingRun = run(project(files), OFFLINE, ['--local']);
    assert.equal(missingRun.status, 1);
    assert.equal(missingRun.lines.length, 1);
    assert.equal(
      missingRun.lines[0],
      [
        'README.md:1 mentions src/x.ts, which does not exist in the project: ',
        'fix the path or remove it. ',
        'A path that states a convention is written as a pattern,',
        ' such as `dir/*.ts` or `dir/<feature>/X.test.ts`, which is not checked.',
      ].join(''),
    );
    const present = project({ ...files, 'src/x.ts': '' });
    assert.deepEqual(run(present, OFFLINE, ['--local']), { status: 0, lines: [] });
  });

  it('known violations: writes the local findings, makes no request and then accepts them', () => {
    const root = twoBroken();
    assert.deepEqual(run(root, OFFLINE, WRITE), { status: 0, lines: [] });
    assert.equal(
      readFileSync(join(root, KNOWN), 'utf8'),
      `${JSON.stringify([{ rule: 'broken-link', path: 'README.md', count: 2 }], undefined, 2)}\n`,
    );
    assert.deepEqual(run(root, OFFLINE), { status: 0, lines: [] });
    writeFileSync(join(root, 'README.md'), '[a](gone.md)\n[b](gone.md)\n[c](gone.md)\n');
    const lines = [1, 2, 3].map((line) => missing(`README.md:${line}`, 'gone.md'));
    assert.deepEqual(run(root, OFFLINE), { status: 1, lines });
  });

  it('known violations: fails on a count that went down until it is shrunk', () => {
    const root = twoBroken();
    run(root, OFFLINE, WRITE);
    writeFileSync(join(root, 'README.md'), '[a](gone.md)\n');
    const stale = `${KNOWN} lists broken-link for README.md with a count of 2, which is now 1`;
    assert.deepEqual(run(root, OFFLINE), {
      status: 1,
      lines: [`${stale}: lower it or ${hint}`],
    });
    assert.deepEqual(run(root, OFFLINE, SHRINK), { status: 0, lines: [] });
    assert.match(readFileSync(join(root, KNOWN), 'utf8'), /"count": 1/u);
  });

  it('known violations: fails on an entry whose document is gone until it is shrunk', () => {
    const root = twoBroken();
    run(root, OFFLINE, WRITE);
    rmSync(join(root, 'README.md'));
    const stale = `${KNOWN} lists broken-link for README.md, which no longer happens`;
    assert.deepEqual(run(root, OFFLINE), {
      status: 1,
      lines: [`${stale}: delete the entry or ${hint}`],
    });
    assert.deepEqual(run(root, OFFLINE, SHRINK), { status: 0, lines: [] });
    assert.equal(readFileSync(join(root, KNOWN), 'utf8'), '[]\n');
  });

  it('known violations: also filters with --local', () => {
    const root = twoBroken();
    run(root, OFFLINE, WRITE);
    assert.deepEqual(run(root, OFFLINE, ['--local']), { status: 0, lines: [] });
  });

  it('known violations: refuses both flags together', () => {
    const root = twoBroken();
    const result = run(root, OFFLINE, [...WRITE, ...SHRINK]);
    assert.equal(result.status, 1);
    assert.match(result.lines.join('\n'), /pass either --write-known-violations/u);
    assert.equal(result.lines.length, 1);
    assert.doesNotMatch(result.lines.join('\n'), /^\s+at /mu);
    assert.equal(existsSync(join(root, KNOWN)), false);
  });

  it('known violations: drops the targets of docLinks.ignoreTargets', () => {
    const root = project({
      'package.json': JSON.stringify({ docLinks: { ignoreTargets: ['gone.md'] } }),
      'README.md': '[a](gone.md) [b](other.md)\n',
    });
    assert.deepEqual(run(root, OFFLINE), {
      status: 1,
      lines: [missing('README.md:1', 'other.md')],
    });
  });

  it('known violations: rejects an ignoreTargets that is not a list of strings', () => {
    const root = project({ 'package.json': JSON.stringify({ docLinks: { ignoreTargets: 1 } }) });
    const result = run(root, OFFLINE);
    assert.equal(result.status, 1);
    assert.match(result.lines.join('\n'), /ignoreTargets in package.json must be a list/u);
  });

  it('known violations: skips the local findings of the files matching docLinks.ignore', () => {
    const root = project({
      'package.json': JSON.stringify({ docLinks: { ignore: ['docs/**'] } }),
      'docs/a.md': '[a](gone.md)\n',
    });
    assert.deepEqual(run(root, OFFLINE), { status: 0, lines: [] });
  });
});
