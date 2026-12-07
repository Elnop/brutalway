import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import type { Server } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { after, describe, it } from 'node:test';
import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import { parseGraphJson } from '#src/shared/graph-format/lib/parseGraphJson.ts';
import { fixtureFs } from '#test/support/lib/fixtureFs.ts';
import { startCli } from '#test/support/lib/startCli.ts';

const run = promisify(execFile);
const PACKAGE_ROOT = join(import.meta.dirname, '..', '..');
const FIXTURE = join('test', 'support', 'fixtures', 'monorepo');

let output: string | null = null;

after(async () => {
  if (output !== null) {
    await rm(output, { recursive: true, force: true });
  }
});

function listen(port: number): Promise<Server | null> {
  const server = createServer();
  return new Promise((resolve) => {
    server.once('error', () => resolve(null));
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function blockRange(first: number, count: number): Promise<Server[]> {
  const servers = await Promise.all(
    Array.from({ length: count }, (_unused, index) => listen(first + index)),
  );
  return servers.filter((server) => server !== null);
}

async function failureOf(args: string[]): Promise<{ code: unknown; stderr: unknown }> {
  const failure = await run('node', ['dist/cli.js', ...args], { cwd: PACKAGE_ROOT }).then(
    () => null,
    (error: unknown) => error,
  );
  assert.ok(failure !== null && typeof failure === 'object');
  assert.ok('code' in failure && 'stderr' in failure);
  return { code: failure.code, stderr: failure.stderr };
}

describe('brutal-graph cli', () => {
  it('brutal-graph --json writes the fixture graph', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'brutal-graph-e2e-'));
    output = folder;
    const file = join(folder, 'graph.json');
    const { stdout } = await run('node', ['dist/cli.js', FIXTURE, '--json', file], {
      cwd: PACKAGE_ROOT,
    });
    const parsed = parseGraphJson(await readFile(file, 'utf8'));
    assert.ok(!('error' in parsed));
    const expected = await analyzeRepo(await fixtureFs(), { label: 'x', toolVersion: '0' });
    assert.equal(parsed.graph.files.length, expected.files.length);
    assert.equal(parsed.graph.edges.length, expected.edges.length);
    assert.equal(parsed.graph.formatVersion, '2.0');
    assert.deepEqual(parsed.graph.externals, expected.externals);
    assert.deepEqual(parsed.graph.externalEdges, expected.externalEdges);
    assert.deepEqual(
      parsed.graph.externals.map((external) => external.id),
      [
        'builtin:node:fs',
        'http:/api',
        'http:api.counter.dev',
        'http:unknown',
        'package:axios',
        'package:lodash',
        'package:react',
      ],
    );
    assert.equal(
      stdout.trim(),
      `${expected.files.length} files, ${expected.edges.length} edges → ${file}`,
    );
  });

  it('serves the fixture graph and prints its url first without --json', async () => {
    const cli = await startCli([FIXTURE, '--no-open', '--port', '0']);
    try {
      assert.match(cli.url, /^http:\/\/127\.0\.0\.1:\d+$/u);
      const response = await fetch(`${cli.url}/graph.json`);
      const parsed = parseGraphJson(await response.text());
      assert.ok(!('error' in parsed));
      const expected = await analyzeRepo(await fixtureFs(), { label: 'x', toolVersion: '0' });
      assert.equal(parsed.graph.files.length, expected.files.length);
      assert.equal(parsed.graph.repo.label, 'monorepo');
    } finally {
      await cli.stop();
    }
  });

  it('exits 1 with a one-line message when the directory does not exist', async () => {
    const missing = join(tmpdir(), 'brutal-graph-missing-folder');
    const { code, stderr } = await failureOf([missing, '--no-open']);
    assert.equal(code, 1);
    assert.equal(stderr, `brutal-graph: ${missing} is not a directory\n`);
  });

  it('exits 1 with a one-line message when the --json file cannot be written', async () => {
    const file = join(tmpdir(), 'brutal-graph-missing-folder', 'graph.json');
    const { code, stderr } = await failureOf([FIXTURE, '--json', file]);
    assert.equal(code, 1);
    assert.match(String(stderr), /^brutal-graph: cannot write .*graph\.json: [^\n]+\n$/u);
  });

  it('exits 2 on an unknown flag', async () => {
    await assert.rejects(run('node', ['dist/cli.js', '--nope'], { cwd: PACKAGE_ROOT }), {
      code: 2,
    });
  });

  it('exits 1 with a one-line message when every port near the asked one is taken', async () => {
    const first = 47000 + Math.floor(Math.random() * 1000);
    const blockers = await blockRange(first, 11);
    try {
      assert.equal(blockers.length, 11);
      const failure = await run(
        'node',
        ['dist/cli.js', FIXTURE, '--no-open', '--port', String(first)],
        { cwd: PACKAGE_ROOT },
      ).then(
        () => null,
        (error: unknown) => error,
      );
      assert.ok(failure !== null && typeof failure === 'object');
      assert.ok('code' in failure && 'stderr' in failure);
      assert.equal(failure.code, 1);
      assert.equal(failure.stderr, `brutal-graph: ports ${first} to ${first + 10} are all taken\n`);
    } finally {
      await Promise.all(blockers.map((server) => new Promise((done) => server.close(done))));
    }
  });
});
