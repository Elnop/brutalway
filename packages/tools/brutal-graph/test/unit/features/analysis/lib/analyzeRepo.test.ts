import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { fixtureFs } from '#test/support/lib/fixtureFs.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';

const NOW = new Date('2026-01-02T03:04:05.000Z');

async function analyzeFixture(embedSources?: boolean): Promise<Graph> {
  return analyzeRepo(await fixtureFs(), {
    label: 'fixture',
    toolVersion: '9.9.9',
    now: () => NOW,
    ...(embedSources === undefined ? {} : { embedSources }),
  });
}

function edgeLines(graph: Graph): string[] {
  return graph.edges.map(
    (edge) => `${graph.files[edge.from]?.path}→${graph.files[edge.to]?.path}:${edge.kind}`,
  );
}

describe('analyzeRepo on the fixture', () => {
  it('lists the source files and nothing else', async () => {
    const graph = await analyzeFixture();
    assert.deepEqual(
      graph.files.map((file) => file.path),
      [
        'apps/web/legacy.cjs',
        'apps/web/src/cycle/a.ts',
        'apps/web/src/cycle/b.ts',
        'apps/web/src/lazy.ts',
        'apps/web/src/main.tsx',
        'apps/web/src/styles/app.css',
        'apps/web/src/styles/base.css',
        'apps/web/src/ui/Button.tsx',
        'apps/web/src/useCounter.ts',
        'libs/core/src/index.ts',
        'libs/core/src/math.ts',
        'libs/core/src/types/CoreTypes.ts',
        'libs/core/test/math.test.ts',
        'my comp/données/v1.2.ts',
        'same/one/index.ts',
        'same/two/index.ts',
      ],
    );
  });

  it('lists the deduplicated edges with their kind', async () => {
    assert.deepEqual(edgeLines(await analyzeFixture()), [
      'apps/web/legacy.cjs→apps/web/src/lazy.ts:require',
      'apps/web/src/cycle/a.ts→apps/web/src/cycle/b.ts:static',
      'apps/web/src/cycle/b.ts→apps/web/src/cycle/a.ts:static',
      'apps/web/src/main.tsx→apps/web/src/lazy.ts:dynamic',
      'apps/web/src/main.tsx→apps/web/src/styles/app.css:static',
      'apps/web/src/main.tsx→apps/web/src/ui/Button.tsx:static',
      'apps/web/src/main.tsx→libs/core/src/index.ts:static',
      'apps/web/src/main.tsx→libs/core/src/math.ts:static',
      'apps/web/src/styles/app.css→apps/web/src/styles/base.css:css',
      'libs/core/src/index.ts→libs/core/src/math.ts:static',
      'libs/core/src/index.ts→libs/core/src/types/CoreTypes.ts:type',
      'libs/core/test/math.test.ts→libs/core/src/math.ts:static',
    ]);
  });

  it('marks cycles only between the two cycle files', async () => {
    const graph = await analyzeFixture();
    const cyclic = graph.edges
      .filter((edge) => edge.cycle)
      .map((edge) => graph.files[edge.from]?.path);
    assert.deepEqual(cyclic, ['apps/web/src/cycle/a.ts', 'apps/web/src/cycle/b.ts']);
  });

  it('lists external nodes by kind then name, workspace packages staying internal', async () => {
    const graph = await analyzeFixture();
    assert.deepEqual(graph.externals, [
      { id: 'builtin:node:fs', kind: 'builtin', name: 'node:fs' },
      { id: 'http:/api', kind: 'http', name: '/api', scope: 'same-origin' },
      { id: 'http:?', kind: 'http', name: '?', scope: 'unknown' },
      { id: 'http:api.counter.dev', kind: 'http', name: 'api.counter.dev', scope: 'remote' },
      { id: 'package:axios', kind: 'package', name: 'axios' },
      { id: 'package:lodash', kind: 'package', name: 'lodash' },
      { id: 'package:react', kind: 'package', name: 'react' },
    ]);
    assert.equal(graph.unresolved, 1);
    assert.equal(graph.assets, 0);
  });

  it('lists each file use of an external with its locations and targets', async () => {
    const graph = await analyzeFixture();
    const lines = graph.externalEdges.map((edge) => ({
      from: graph.files[edge.from]?.path,
      to: graph.externals[edge.to]?.id,
      kind: edge.kind,
      locations: edge.locations,
    }));
    const hook = 'apps/web/src/useCounter.ts';
    assert.deepEqual(lines, [
      {
        from: 'apps/web/src/main.tsx',
        to: 'package:react',
        kind: 'static',
        locations: [{ line: 4, column: 26, target: 'react' }],
      },
      {
        from: hook,
        to: 'builtin:node:fs',
        kind: 'static',
        locations: [{ line: 3, column: 26, target: 'node:fs/promises' }],
      },
      {
        from: hook,
        to: 'http:/api',
        kind: 'call',
        locations: [{ line: 6, column: 3, target: '/api/counters/:id' }],
      },
      {
        from: hook,
        to: 'http:?',
        kind: 'call',
        locations: [{ line: 8, column: 3 }],
      },
      {
        from: hook,
        to: 'http:api.counter.dev',
        kind: 'call',
        locations: [{ line: 7, column: 3, target: '/v1/total' }],
      },
      {
        from: hook,
        to: 'package:axios',
        kind: 'static',
        locations: [{ line: 1, column: 19, target: 'axios' }],
      },
      {
        from: hook,
        to: 'package:lodash',
        kind: 'static',
        locations: [{ line: 2, column: 26, target: 'lodash/fp' }],
      },
    ]);
  });

  it('merges repeated uses of one external in a file into one edge per kind', async () => {
    const fs = stubSourceFs({
      'src/a.ts':
        "import x from 'zod';\nimport type { T } from 'zod';\nfetch('/api/a');\nfetch('/api/b');\n",
      'src/b.ts': "import y from 'zod/v4';\n",
    });
    const graph = await analyzeRepo(fs, { label: 'stub', toolVersion: '9.9.9', now: () => NOW });
    assert.deepEqual(
      graph.externals.map((external) => external.id),
      ['http:/api', 'package:zod'],
    );
    assert.deepEqual(
      graph.externalEdges.map((edge) => [edge.from, edge.to, edge.kind, edge.locations.length]),
      [
        [0, 0, 'call', 2],
        [0, 1, 'static', 1],
        [0, 1, 'type', 1],
        [1, 1, 'static', 1],
      ],
    );
  });

  it('lists a missing import once, whatever the number of statements naming it', async () => {
    const fs = stubSourceFs({
      'src/main.ts':
        "import type { A } from './gone';\nimport { b } from './gone';\nexport * from './gone';\n",
    });
    const graph = await analyzeRepo(fs, { label: 'stub', toolVersion: '9.9.9', now: () => NOW });
    assert.deepEqual(graph.unresolvedImports, [{ from: 0, specifier: './gone' }]);
    assert.equal(graph.unresolved, 1);
  });

  it('lists each unresolved import with its source file and raw specifier', async () => {
    const fs = stubSourceFs({
      'src/main.ts': "import './gone.svg?url';\nimport './there.ts';\nimport './nope';\n",
      'src/there.ts': '',
    });
    const graph = await analyzeRepo(fs, { label: 'stub', toolVersion: '9.9.9', now: () => NOW });
    assert.deepEqual(graph.unresolvedImports, [
      { from: 0, specifier: './gone.svg?url' },
      { from: 0, specifier: './nope' },
    ]);
    assert.equal(graph.unresolved, graph.unresolvedImports.length);
  });

  it('counts existing non-source targets as assets, apart from unresolved', async () => {
    const fs = stubSourceFs({
      'src/main.ts': "import './data.json';\nimport './logo.svg?url';\nimport './gone.svg';\n",
      'src/data.json': '{}',
      'src/logo.svg': '',
    });
    const graph = await analyzeRepo(fs, { label: 'stub', toolVersion: '9.9.9', now: () => NOW });
    assert.equal(graph.assets, 2);
    assert.equal(graph.unresolved, 1);
  });

  it('derives roles from the path relative to the project', async () => {
    const graph = await analyzeFixture();
    function roleOf(path: string): string | undefined {
      return graph.files.find((file) => file.path === path)?.role;
    }
    assert.equal(roleOf('libs/core/test/math.test.ts'), 'test');
    assert.equal(roleOf('apps/web/src/useCounter.ts'), 'hook');
    assert.equal(roleOf('apps/web/src/ui/Button.tsx'), 'component');
    assert.equal(roleOf('apps/web/src/styles/app.css'), 'style');
  });

  it('fills the header from the options', async () => {
    const graph = await analyzeFixture();
    assert.equal(graph.formatVersion, '2.0');
    assert.deepEqual(graph.tool, { name: 'brutal-graph', version: '9.9.9' });
    assert.equal(graph.createdAt, NOW.toISOString());
    assert.deepEqual(graph.repo, { label: 'fixture', url: null, commit: null });
    assert.deepEqual(
      graph.projects.map((project) => project.path),
      ['', 'apps/web', 'libs/core'],
    );
  });

  it('embeds no content by default and the content with embedSources', async () => {
    const plain = await analyzeFixture();
    assert.ok(plain.files.every((file) => !('content' in file)));
    const embedded = await analyzeFixture(true);
    const lazy = embedded.files.find((file) => file.path === 'apps/web/src/lazy.ts');
    assert.equal(lazy?.content, 'export const lazyValue = 1;\n');
    assert.equal(lazy?.size, 28);
  });
});
