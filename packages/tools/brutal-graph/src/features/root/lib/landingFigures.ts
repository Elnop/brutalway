import type { Figure } from '#src/features/root/RootTypes.ts';
import { externalFigures } from '#src/features/root/lib/externalFigures.ts';
import { figureOf } from '#src/features/root/lib/figureOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { shownCounts } from '#src/shared/graph-format/lib/shownCounts.ts';

function filesFigure(files: number, hiddenTests: number): Figure {
  const figure = figureOf(files, 'fichier', 'fichiers');
  return hiddenTests === 0
    ? figure
    : { ...figure, note: `+ ${hiddenTests} ${hiddenTests === 1 ? 'test' : 'tests'}` };
}

export function landingFigures(graph: Graph): Figure[] {
  const { files, imports, hiddenTests } = shownCounts(graph, true);
  return [
    filesFigure(files, hiddenTests),
    figureOf(imports, 'import', 'imports'),
    ...externalFigures(graph),
  ];
}
