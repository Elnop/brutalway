import type { FilePositions } from '#src/features/app/AppTypes.ts';
import type {
  Comparison,
  GraphExternal,
  GraphExternalEdge,
} from '#src/shared/graph-format/GraphTypes.ts';

type Drawn = { files: FilePositions; externals: GraphExternal[] };

function keptPairs({ head }: Comparison): Set<string> {
  return new Set(
    head.externalEdges.map(
      (edge) => `${head.files[edge.from]?.path ?? ''}|${head.externals[edge.to]?.id ?? ''}`,
    ),
  );
}

export function ghostExternalEdges(comparison: Comparison, drawn: Drawn): GraphExternalEdge[] {
  const kept = keptPairs(comparison);
  return comparison.diff.externalEdges.removed.flatMap((edge) => {
    const from = drawn.files.get(edge.path);
    const to = drawn.externals.findIndex((external) => external.id === edge.externalId);
    const duplicate = kept.has(`${edge.path}|${edge.externalId}`);
    return from === undefined || to === -1 || duplicate
      ? []
      : [{ from, to, kind: edge.kind, locations: [] }];
  });
}
