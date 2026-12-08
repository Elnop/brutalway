import { READABLE_ZOOM, ZOOM_RANGE } from '#src/features/app/configs/AppConfig.ts';
import type { BudgetProbe, Overrides, Structure } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { fitView } from '#src/features/app/lib/fitView.ts';
import { layoutBoxes } from '#src/features/app/lib/layoutBoxes.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';

const NO_OVERRIDES: Overrides = { expanded: new Set(), collapsed: new Set() };

function structureWith(probe: BudgetProbe, budget: number): Structure {
  return buildStructure(probe.graph, probe.index, {
    cwd: probe.cwd,
    overrides: NO_OVERRIDES,
    budget,
  });
}

export function isReadable(probe: BudgetProbe, budget: number): boolean {
  const structure = structureWith(probe, budget);
  const scene = layoutBoxes(structure, visibleEdges(probe.graph, structure));
  const whole = { x: 0, y: 0, w: scene.width, h: scene.height };
  const { size, insets } = probe.frame;
  return fitView(whole, size, insets, ZOOM_RANGE).zoom >= READABLE_ZOOM;
}
