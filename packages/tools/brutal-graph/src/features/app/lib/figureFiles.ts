import type { ChangesModel } from '#src/features/app/AppTypes.ts';
import { pathComparator } from '#src/features/app/lib/pathComparator.ts';

export function sortedUnique(model: ChangesModel, files: number[]): number[] {
  const selectable = files.filter((file) => file < model.graph.files.length);
  return [...new Set(selectable)].toSorted(pathComparator(model.drawn));
}

export function sourcesOf(model: ChangesModel, positions: ReadonlySet<number>): number[] {
  const froms = [...positions].flatMap((position) => model.drawn.edges[position]?.from ?? []);
  return sortedUnique(model, froms);
}
