import type {
  Depth,
  Focus,
  FolderIndex,
  ItemKey,
  Overrides,
  Structure,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { reach } from '#src/features/app/lib/reach.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type ViewSetup = {
  cwd?: string;
  hideTests?: boolean;
  overrides?: Overrides;
  budget?: number;
  selected?: ItemKey;
  depth?: Depth;
  deps?: readonly string[];
};

type View = {
  index: FolderIndex;
  structure: Structure;
  edges: VisibleEdge[];
  focus: Focus | null;
};

const NO_OVERRIDES: Overrides = { expanded: new Set(), collapsed: new Set() };

export function viewOf(graph: Graph, setup: ViewSetup = {}): View {
  const index = folderIndex(graph, setup.hideTests ?? true);
  const structure = buildStructure(graph, index, {
    cwd: setup.cwd ?? '',
    overrides: setup.overrides ?? NO_OVERRIDES,
    ...(setup.budget === undefined ? {} : { budget: setup.budget }),
    ...(setup.deps === undefined ? {} : { deps: setup.deps }),
  });
  const edges = visibleEdges(graph, structure);
  const focus =
    setup.selected === undefined ? null : reach(edges, setup.selected, structure, setup.depth ?? 2);
  return { index, structure, edges, focus };
}
