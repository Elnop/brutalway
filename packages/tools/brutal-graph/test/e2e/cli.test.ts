import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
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

  it('exits 2 on an unknown flag', async () => {
    await assert.rejects(run('node', ['dist/cli.js', '--nope'], { cwd: PACKAGE_ROOT }), {
      code: 2,
    });
  });
});
