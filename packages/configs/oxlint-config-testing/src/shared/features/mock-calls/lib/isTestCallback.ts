import type { ESTree } from '@oxlint/plugins';
import { isNodeTestContext } from '#src/shared/features/mock-calls/lib/isNodeTestContext.ts';
import type { MockBindings } from '#src/shared/features/mock-calls/mockCallTypes.ts';

function rootOf(callee: ESTree.Node): ESTree.Node {
  return callee.type === 'MemberExpression' ? rootOf(callee.object) : callee;
}

export function isTestCallback(fn: ESTree.Node, bindings: MockBindings): boolean {
  const call = fn.parent;
  if (call?.type !== 'CallExpression') return false;
  const root = rootOf(call.callee);
  return root.type === 'Identifier' && isNodeTestContext(root, bindings);
}
