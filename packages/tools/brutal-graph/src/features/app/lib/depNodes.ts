import type { DepNode, ItemKey } from '#src/features/app/AppTypes.ts';
import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import type { Graph, GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

type Leaves = ReadonlyMap<number, ItemKey>;

function usersByExternal(
  graph: Graph,
  leafOf: Leaves,
  kinds: readonly string[],
): Map<number, Set<number>> {
  const users = new Map<number, Set<number>>();
  for (const edge of graph.externalEdges) {
    const kind = graph.externals[edge.to]?.kind ?? '';
    if (kinds.includes(kind) && leafOf.has(edge.from)) {
      users.set(edge.to, (users.get(edge.to) ?? new Set()).add(edge.from));
    }
  }
  return users;
}

function nodeOf(index: number, external: GraphExternal, users: Set<number>): DepNode {
  const files = [...users].toSorted((left, right) => left - right);
  return { kind: 'dep', key: depKeyOf(external.id), index, external, files };
}

export function depNodes(graph: Graph, leafOf: Leaves, kinds: readonly string[]): DepNode[] {
  return [...usersByExternal(graph, leafOf, kinds)]
    .toSorted(([left], [right]) => left - right)
    .flatMap(([index, users]) => {
      const external = graph.externals[index];
      return external === undefined ? [] : [nodeOf(index, external, users)];
    });
}
