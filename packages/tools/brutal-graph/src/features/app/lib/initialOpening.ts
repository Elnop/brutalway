import type { ChangesModel, Opening } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function neighboursOf(graph: Graph, files: ReadonlySet<number>): Set<number> {
  const around = new Set(files);
  for (const edge of graph.edges) {
    if (files.has(edge.from)) {
      around.add(edge.to);
    }
    if (files.has(edge.to)) {
      around.add(edge.from);
    }
  }
  return around;
}

function foldersOf(graph: Graph, files: ReadonlySet<number>): Set<string> {
  return new Set(
    [...files].flatMap((file) => ancestorsOf(parentOf(graph.files[file]?.path ?? ''))),
  );
}

function allFolders(graph: Graph): Set<string> {
  return new Set(graph.files.flatMap((file) => ancestorsOf(parentOf(file.path))));
}

function closedChildren(everything: Set<string>, open: Set<string>): string[] {
  return [...everything].filter((folder) => !open.has(folder) && open.has(parentOf(folder)));
}

export function initialOpening(model: ChangesModel): Opening {
  const graph = model.drawn;
  const open = foldersOf(graph, neighboursOf(graph, model.index.touched));
  return {
    expanded: [...open].toSorted(),
    collapsed: closedChildren(allFolders(graph), new Set(['', ...open])).toSorted(),
  };
}
