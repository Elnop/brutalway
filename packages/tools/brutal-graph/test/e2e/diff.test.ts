import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';
import { memorySourceFs } from '#src/shared/source-fs/lib/memorySourceFs.ts';
import { firstState, secondStateChanges } from '#test/support/lib/historyFiles.ts';

async function graphOf(files: Record<string, string>, commit: string) {
  return analyzeRepo(memorySourceFs('/repo', files), {
    label: 'history',
    toolVersion: '9.9.9',
    commit,
  });
}

function secondState(): Record<string, string> {
  const files = { ...firstState(), ...secondStateChanges() };
  const { 'src/old.ts': renamed, 'src/gone.ts': _gone, ...rest } = files;
  return { ...rest, 'src/renamed.ts': renamed ?? '' };
}

const RENAMES = [{ from: 'src/old.ts', to: 'src/renamed.ts' }];

describe('diffGraphs on analyzed states', () => {
  it('gives an empty diff when a graph is compared with itself', async () => {
    const graph = await graphOf(firstState(), 'one');
    const diff = diffGraphs(graph, graph);
    assert.deepEqual(diff.files, { added: [], removed: [], kept: 6, renamed: [], changed: [] });
    assert.deepEqual(diff.edges, { added: [], removed: [], kept: 4 });
    assert.deepEqual(diff.cycles, { appeared: [], disappeared: [] });
    assert.deepEqual(diff.externals, { added: [], removed: [] });
    assert.deepEqual(diff.externalEdges, { added: [], removed: [], kept: 2 });
  });

  it('describes the two sides and the format', async () => {
    const base = await graphOf(firstState(), 'one');
    const head = await graphOf(secondState(), 'two');
    const diff = diffGraphs(base, head, RENAMES);
    assert.equal(diff.diffFormatVersion, '1.0');
    assert.deepEqual(diff.tool, { name: 'brutal-graph', version: '9.9.9' });
    assert.deepEqual(diff.base, { label: 'history', url: null, commit: 'one' });
    assert.deepEqual(diff.head, { label: 'history', url: null, commit: 'two' });
  });

  it('lists exact file, edge, cycle and external changes, a rename being kept', async () => {
    const base = await graphOf(firstState(), 'one');
    const head = await graphOf(secondState(), 'two');
    const diff = diffGraphs(base, head, RENAMES);
    assert.deepEqual(diff.files, {
      added: ['src/new.ts'],
      removed: ['src/gone.ts'],
      kept: 5,
      renamed: RENAMES,
      changed: [],
    });
    assert.deepEqual(diff.edges, {
      added: [
        { from: 'src/b.ts', to: 'src/a.ts', kind: 'static' },
        { from: 'src/new.ts', to: 'src/a.ts', kind: 'static' },
      ],
      removed: [{ from: 'src/d.ts', to: 'src/c.ts', kind: 'static' }],
      kept: 3,
    });
    assert.deepEqual(diff.cycles, {
      appeared: [{ files: ['src/a.ts', 'src/b.ts'] }],
      disappeared: [{ files: ['src/c.ts', 'src/d.ts'] }],
    });
    assert.deepEqual(diff.externals, {
      added: [{ id: 'package:react', kind: 'package', name: 'react' }],
      removed: [{ id: 'builtin:node:path', kind: 'builtin', name: 'node:path' }],
    });
    assert.deepEqual(diff.externalEdges, {
      added: [{ path: 'src/new.ts', externalId: 'package:react', kind: 'static' }],
      removed: [{ path: 'src/gone.ts', externalId: 'builtin:node:path', kind: 'static' }],
      kept: 1,
    });
  });

  it('shows a rename as a removal and an addition without the renames', async () => {
    const base = await graphOf(firstState(), 'one');
    const head = await graphOf(secondState(), 'two');
    const diff = diffGraphs(base, head);
    assert.deepEqual(diff.files.added, ['src/new.ts', 'src/renamed.ts']);
    assert.deepEqual(diff.files.removed, ['src/gone.ts', 'src/old.ts']);
    assert.deepEqual(diff.files.renamed, []);
  });

  it('ignores a rename that does not match the two graphs', async () => {
    const base = await graphOf(firstState(), 'one');
    const diff = diffGraphs(base, base, [{ from: 'src/none.ts', to: 'src/other.ts' }]);
    assert.deepEqual(diff.files.renamed, []);
    assert.deepEqual(diff.files.added, []);
  });
});
