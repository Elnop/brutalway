import type { ESTree } from '@oxlint/plugins';
import { doublePathOf } from '#src/features/mocked-source-uses-double/lib/doublePathOf.ts';
import { specifierOf } from '#src/features/mocked-source-uses-double/lib/specifierOf.ts';

export function loadedDoublePath(node: ESTree.Node | undefined): string | undefined {
  if (node?.type === 'ImportExpression') return doublePathOf(specifierOf(node.source));
  if (node?.type !== 'CallExpression') return undefined;
  const [argument] = node.arguments;
  if (node.callee.type !== 'Identifier' || node.callee.name !== 'require') return undefined;
  if (node.arguments.length !== 1 || argument === undefined) return undefined;
  return doublePathOf(specifierOf(argument));
}
