import type { ESTree } from '@oxlint/plugins';
import { memberName } from '#src/shared/features/mock-calls/lib/memberName.ts';

export function runnerOfMockCall(
  call: ESTree.CallExpression,
  known: Set<string>,
): string | undefined {
  const { callee } = call;
  if (callee.type !== 'MemberExpression' || callee.object.type !== 'Identifier') return undefined;
  if (memberName(callee) !== 'fn') return undefined;
  return known.has(callee.object.name) ? callee.object.name : undefined;
}
