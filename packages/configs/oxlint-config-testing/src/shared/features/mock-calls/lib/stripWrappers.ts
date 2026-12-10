import type { ESTree } from '@oxlint/plugins';

export function stripWrappers(node: ESTree.Node): ESTree.Node {
  if (
    node.type === 'TSNonNullExpression' ||
    node.type === 'TSAsExpression' ||
    node.type === 'TSSatisfiesExpression' ||
    node.type === 'TSTypeAssertion' ||
    node.type === 'ParenthesizedExpression' ||
    node.type === 'ChainExpression'
  ) {
    return stripWrappers(node.expression);
  }
  if (node.type === 'AwaitExpression') return stripWrappers(node.argument);
  return node;
}
