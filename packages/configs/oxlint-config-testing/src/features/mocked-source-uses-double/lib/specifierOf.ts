import type { ESTree } from '@oxlint/plugins';
import { literalText } from '#src/features/mocked-source-uses-double/lib/literalText.ts';

export function specifierOf(node: ESTree.Node): string | undefined {
  return node.type === 'ImportExpression' ? literalText(node.source) : literalText(node);
}
