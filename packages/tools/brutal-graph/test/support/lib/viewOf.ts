import type { FolderIndex, Overrides, Structure } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type ViewSetup = {
  cwd?: string;
  hideTests?: boolean;
  overrides?: Overrides;
  budget?: number;
};

const NO_OVERRIDES: Overrides = { expanded: new Set(), collapsed: new Set() };

export function viewOf(
  graph: Graph,
  setup: ViewSetup = {},
): { index: FolderIndex; structure: Structure } {
  const index = folderIndex(graph, setup.hideTests ?? true);
  const structure = buildStructure(graph, index, {
    cwd: setup.cwd ?? '',
    overrides: setup.overrides ?? NO_OVERRIDES,
    ...(setup.budget === undefined ? {} : { budget: setup.budget }),
  });
  return { index, structure };
}
