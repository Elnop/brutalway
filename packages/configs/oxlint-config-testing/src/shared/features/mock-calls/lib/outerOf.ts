import type { ESTree } from '@oxlint/plugins';
import { stripWrappers } from '#src/shared/features/mock-calls/lib/stripWrappers.ts';

export function outerOf(node: ESTree.Node): ESTree.Node {
  let current = node;
  while (current.parent !== null && current.parent !== undefined) {
    if (stripWrappers(current.parent) === current.parent) return current;
    current = current.parent;
  }
  return current;
}
