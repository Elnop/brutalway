import type { EntryPoint, ViewRef } from '#src/features/root/RootTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cardFigures(
  entries: EntryPoint[],
  views: ViewRef[],
  graph: Graph,
): Record<string, string> {
  const figures = new Map(views.map((view) => [view.id, view.figure]));
  return Object.fromEntries(
    entries.flatMap((entry) => {
      const figure = figures.get(entry.view);
      return figure === undefined ? [] : [[entry.id, figure(graph)]];
    }),
  );
}
