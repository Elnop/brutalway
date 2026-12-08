import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DrawingContent, ExportContent } from '#src/features/app/AppTypes.ts';
import { framingChoice } from '#src/features/app/lib/framingChoice.ts';

const DRAWING: DrawingContent = {
  title: 'demo › Cycles 1/2',
  naming: { project: 'demo', view: 'cycles', cwd: '' },
  legend: [],
};

const SCENE: ExportContent = {
  model: { width: 0, height: 0, boxes: [], nodes: [], carets: [], edges: [] },
  legend: [],
  crumbs: [],
  naming: { project: 'demo', view: 'simple', cwd: '' },
};

describe('framingChoice', () => {
  it('hides the Cadrage group for a drawing export', () => {
    assert.equal(framingChoice(DRAWING), false);
  });

  it('offers the Cadrage group for a scene export', () => {
    assert.equal(framingChoice(SCENE), true);
  });
});
