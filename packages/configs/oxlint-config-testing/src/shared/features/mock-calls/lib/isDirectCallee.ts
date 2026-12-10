import type { ESTree } from '@oxlint/plugins';
import { outerOf } from '#src/shared/features/mock-calls/lib/outerOf.ts';

export function isDirectCallee(node: ESTree.Node): boolean {
  const outer = outerOf(node);
  const { parent } = outer;
  return parent?.type === 'CallExpression' && parent.callee === outer;
}
