import type { ESTree } from '@oxlint/plugins';
import { literalText } from '#src/shared/features/literal-text/literalText.ts';

export function specifierOf(node: ESTree.Node): string | undefined {
  return node.type === 'ImportExpression' ? literalText(node.source) : literalText(node);
}
