import type { ExternalUse } from '#src/features/analysis/types/ExternalsTypes.ts';
import type { GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

export function externalOfUse(use: ExternalUse): GraphExternal {
  return { id: `${use.kind}:${use.name}`, kind: use.kind, name: use.name };
}
