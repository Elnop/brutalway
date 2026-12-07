import type { Comparison, Rename } from '#src/shared/graph-format/GraphTypes.ts';
import { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

type State = { paths: string[]; edges: Array<[string, string]> };

type Options = { renames?: Rename[]; changed?: string[]; truncated?: boolean };

export function comparisonOf(base: State, head: State, options: Options = {}): Comparison {
  const baseGraph = cyclicGraph(base.paths, base.edges);
  const headGraph = cyclicGraph(head.paths, head.edges);
  const diff = diffGraphs(baseGraph, headGraph, options.renames ?? [], options.changed ?? []);
  return {
    base: baseGraph,
    head: headGraph,
    diff,
    ...(options.truncated === undefined ? {} : { truncated: options.truncated }),
  };
}
