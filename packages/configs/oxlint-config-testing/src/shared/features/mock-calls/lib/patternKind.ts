import type { ESTree } from '@oxlint/plugins';
import { isNodeTestContext } from '#src/shared/features/mock-calls/lib/isNodeTestContext.ts';
import { mockObject } from '#src/shared/features/mock-calls/lib/mockObject.ts';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';
import type { MockBindings, PatternKind } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function patternKind(source: ESTree.Node, bindings: MockBindings): PatternKind | undefined {
  const kind = mockObject(source, bindings);
  if (kind !== undefined) return kind;
  const target = stripWrappers(source);
  return target.type === 'Identifier' && isNodeTestContext(target, bindings) ? 'test' : undefined;
}
