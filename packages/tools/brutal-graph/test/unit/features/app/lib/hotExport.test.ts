import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotExport } from '#src/features/app/lib/hotExport.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

const GRAPH = hotGraph();

function contentOf(state = hotStart()): ReturnType<typeof hotExport> {
  return hotExport({ graph: GRAPH, project: 'demo', state, model: hotModelOf(GRAPH, state) });
}

describe('hotExport', () => {
  it('titles the drawing with the project, the file and the measure', () => {
    assert.equal(contentOf().title, 'demo › Points chauds › a.ts (importé par)');
    assert.equal(
      contentOf({ ...hotStart(), measure: 'out' }).title,
      'demo › Points chauds › main.ts (importe)',
    );
    assert.equal(
      contentOf({ ...hotStart(), measure: 'both' }).title,
      'demo › Points chauds › a.ts (importé par et importe)',
    );
  });

  it('names the file after the centre without its extension', () => {
    assert.deepEqual(contentOf().naming, {
      project: 'demo',
      view: 'hot',
      cwd: '',
      context: 'a',
    });
  });

  it('carries the legend of the drawing', () => {
    assert.ok(contentOf().legend.some((entry) => entry.swatch === 'bg-swatch-hot-edge'));
  });

  it('falls back to the plain title without a centre', () => {
    const empty = { ...GRAPH, edges: [] };
    const content = hotExport({
      graph: empty,
      project: 'demo',
      state: hotStart(),
      model: hotModelOf(empty, hotStart()),
    });
    assert.equal(content.title, 'demo › Points chauds');
  });
});
