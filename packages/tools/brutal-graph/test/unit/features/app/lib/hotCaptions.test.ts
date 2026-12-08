import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotDrawing, HotModel } from '#src/features/app/AppTypes.ts';
import { hotCaptions } from '#src/features/app/lib/hotCaptions.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';
import { hubGraph } from '#test/support/lib/hubGraph.ts';

function drawingOf(model: HotModel): HotDrawing {
  assert.ok(model.drawing !== null);
  return model.drawing;
}

describe('hotCaptions', () => {
  it('counts the files of each side and aligns them with their column', () => {
    const graph = hubGraph([3, 2]);
    const model = hotModelOf(graph, hotStart());
    const [imports, importers] = hotCaptions(drawingOf(model), model.left, model.right);
    assert.deepEqual(imports, { text: 'Importe · 0', x: 24 });
    assert.equal(importers?.text, 'Importé par · 5');
    assert.equal(importers?.x, (model.drawing?.width ?? 0) - 24 - 180);
  });

  it('counts both sides of a file in the middle', () => {
    const model = hotModelOf(hotGraph(), { ...hotStart(), file: 2 });
    const captions = hotCaptions(drawingOf(model), model.left, model.right);
    assert.deepEqual(
      captions.map((caption) => caption.text),
      ['Importe · 1', 'Importé par · 2'],
    );
  });
});
