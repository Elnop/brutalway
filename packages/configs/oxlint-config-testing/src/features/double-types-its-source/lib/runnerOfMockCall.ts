import type { ESTree } from '@oxlint/plugins';
import type { MockCallRunner } from '#src/features/double-types-its-source/doubleFindingTypes.ts';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';

function runnerOfObject(object: ESTree.Node, known: Set<string>): string | undefined {
  if (object.type === 'Identifier') return known.has(object.name) ? object.name : undefined;
  if (object.type !== 'MemberExpression') return undefined;
  const name = memberName(object);
  return name === 'jest' || name === 'vi' ? name : undefined;
}

export function runnerOfMockCall(
  call: ESTree.CallExpression,
  known: Set<string>,
): MockCallRunner | undefined {
  const { callee } = call;
  if (callee.type !== 'MemberExpression' || memberName(callee) !== 'fn') return undefined;
  const name = runnerOfObject(stripWrappers(callee.object), known);
  if (name === undefined) return undefined;
  return { name, plain: callee.object.type === 'Identifier' };
}
