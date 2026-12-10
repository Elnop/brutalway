import type { ESTree } from '@oxlint/plugins';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';

export function isDirectCallee(node: ESTree.Node): boolean {
  let current = node;
  while (current.parent !== null && current.parent !== undefined) {
    const { parent } = current;
    if (parent.type === 'CallExpression') return stripWrappers(parent.callee) === node;
    if (stripWrappers(parent) === parent) return false;
    current = parent;
  }
  return false;
}
