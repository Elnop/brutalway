import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { after, before, describe, it } from 'node:test';
import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';
import { firstState, secondStateChanges } from '#test/support/lib/historyFiles.ts';
import type { HistoryRepo } from '#test/support/types/HistoryTypes.ts';
import { historyRepo } from '#test/support/lib/historyRepo.ts';
import { startCli } from '#test/support/lib/startCli.ts';

const run = promisify(execFile);
const PACKAGE_ROOT = join(import.meta.dirname, '..', '..');

let repo: HistoryRepo;
let outputs: string;

before(async () => {
  repo = await historyRepo();
  outputs = await mkdtemp(join(tmpdir(), 'brutal-graph-compare-'));
  await repo.write(firstState());
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'first');
  repo.git('tag', 'first');
  await repo.move('src/old.ts', 'src/renamed.ts');
  await rm(join(repo.root, 'src/gone.ts'));
  await repo.write(secondStateChanges());
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'second');
  repo.git('tag', 'second');
});

after(async () => {
  await Promise.all([repo.remove(), rm(outputs, { recursive: true, force: true })]);
});

async function diffOf(args: string[]): Promise<GraphDiff> {
  const file = join(outputs, `diff-${Math.random()}.json`);
  await run('node', ['dist/cli.js', repo.root, ...args, '--json', file], { cwd: PACKAGE_ROOT });
  return JSON.parse(await readFile(file, 'utf8'));
}

describe('brutal-graph --compare', () => {
  it('compares two refs and writes the diff JSON', async () => {
    const diff = await diffOf(['--compare', 'first..second']);
    assert.equal(diff.diffFormatVersion, '1.0');
    assert.equal(diff.base.commit, repo.git('rev-parse', 'first'));
    assert.equal(diff.head.commit, repo.git('rev-parse', 'second'));
    assert.deepEqual(diff.files.renamed, [{ from: 'src/old.ts', to: 'src/renamed.ts' }]);
    assert.deepEqual(diff.files.added, ['src/new.ts']);
    assert.deepEqual(diff.files.changed, ['src/b.ts', 'src/d.ts']);
    assert.deepEqual(diff.edges.added, [
      { from: 'src/b.ts', to: 'src/a.ts', kind: 'static' },
      { from: 'src/new.ts', to: 'src/a.ts', kind: 'static' },
    ]);
    assert.deepEqual(diff.edges.removed, [{ from: 'src/d.ts', to: 'src/c.ts', kind: 'static' }]);
    assert.deepEqual(diff.cycles.appeared, [{ files: ['src/a.ts', 'src/b.ts'] }]);
    assert.deepEqual(diff.cycles.disappeared, [{ files: ['src/c.ts', 'src/d.ts'] }]);
  });

  it('compares a ref with the working tree, untracked files included', async () => {
    await repo.write({ 'src/untracked.ts': "import './a.ts';\n" });
    try {
      const diff = await diffOf(['--compare', 'second']);
      assert.equal(diff.head.commit, null);
      assert.deepEqual(diff.files.added, ['src/untracked.ts']);
      assert.deepEqual(diff.edges.added, [
        { from: 'src/untracked.ts', to: 'src/a.ts', kind: 'static' },
      ]);
    } finally {
      await rm(join(repo.root, 'src/untracked.ts'));
    }
  });

  it('gives an empty diff when the working tree is the compared ref', async () => {
    const diff = await diffOf(['--compare', 'second']);
    assert.deepEqual(diff.files.added, []);
    assert.deepEqual(diff.edges.added, []);
    assert.deepEqual(diff.edges.removed, []);
  });

  it('serves the app on the comparison without --json', async () => {
    const cli = await startCli([
      repo.root,
      '--compare',
      'first..second',
      '--no-open',
      '--port',
      '0',
    ]);
    try {
      assert.match(cli.url, /^http:\/\/127\.0\.0\.1:\d+\/#changes\?/u);
      assert.match(cli.url, /base=first/u);
      assert.match(cli.url, /head=second/u);
    } finally {
      await cli.stop();
    }
  });

  it('exits 2 with a clear message on an unknown ref', async () => {
    const failure = await run('node', ['dist/cli.js', repo.root, '--compare', 'nope..second'], {
      cwd: PACKAGE_ROOT,
    }).then(
      () => null,
      (error: unknown) => error,
    );
    assert.ok(failure !== null && typeof failure === 'object');
    assert.ok('code' in failure && 'stderr' in failure);
    assert.equal(failure.code, 2);
    assert.equal(failure.stderr, 'brutal-graph: unknown ref "nope"\n');
  });

  it('runs from a subdirectory of the repository', async () => {
    const file = join(outputs, 'sub.json');
    await run(
      'node',
      [join(PACKAGE_ROOT, 'dist/cli.js'), '.', '--compare', 'first..second', '--json', file],
      {
        cwd: join(repo.root, 'src'),
      },
    );
    const diff: GraphDiff = JSON.parse(await readFile(file, 'utf8'));
    assert.deepEqual(diff.files.added, ['new.ts']);
    assert.deepEqual(diff.files.renamed, [{ from: 'old.ts', to: 'renamed.ts' }]);
    assert.deepEqual(diff.cycles.appeared, [{ files: ['a.ts', 'b.ts'] }]);
  });

  it('warns about the flags that --compare ignores', async () => {
    const file = join(outputs, 'warn.json');
    const { stderr } = await run(
      'node',
      ['dist/cli.js', repo.root, '--compare', 'second', '--no-open', '--port', '0', '--json', file],
      { cwd: PACKAGE_ROOT },
    );
    assert.equal(stderr, 'brutal-graph: --port, --no-open ignored with --compare\n');
  });

  it('exits 2 outside a git repository', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'brutal-graph-nogit-'));
    try {
      const failure = await run('node', ['dist/cli.js', folder, '--compare', 'main'], {
        cwd: PACKAGE_ROOT,
      }).then(
        () => null,
        (error: unknown) => error,
      );
      assert.ok(failure !== null && typeof failure === 'object');
      assert.ok('code' in failure && 'stderr' in failure);
      assert.equal(failure.code, 2);
      assert.equal(failure.stderr, `brutal-graph: ${folder} is not a git repository\n`);
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  });

  it('gives an empty diff on a clean tree that holds symlinks', async () => {
    const linked = await historyRepo();
    try {
      await linked.write(firstState());
      await symlink('a.ts', join(linked.root, 'src/alias.ts'));
      await symlink('../../outside.ts', join(linked.root, 'src/leak.ts'));
      linked.git('add', '-A');
      linked.git('commit', '--quiet', '-m', 'linked');
      const file = join(outputs, 'links.json');
      await run('node', ['dist/cli.js', linked.root, '--compare', 'HEAD', '--json', file], {
        cwd: PACKAGE_ROOT,
      });
      const diff: GraphDiff = JSON.parse(await readFile(file, 'utf8'));
      assert.deepEqual(diff.files.added, []);
      assert.deepEqual(diff.files.removed, []);
      assert.deepEqual(diff.edges, { added: [], removed: [], kept: 5 });
    } finally {
      await linked.remove();
    }
  });
});
