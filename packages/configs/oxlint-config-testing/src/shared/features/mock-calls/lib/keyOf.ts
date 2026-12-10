import type { ESTree } from '@oxlint/plugins';
import type { MockBindings } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function keyOf(identifier: ESTree.Node, bindings: MockBindings): unknown {
  const reference = bindings.references.get(identifier.start);
  if (reference === undefined) return bindings.declarations.get(identifier.start);
  const declared = reference.resolved !== null && reference.resolved.defs.length > 0;
  return declared ? reference.resolved : `global:${reference.identifier.name}`;
}
