import type { ESTree } from '@oxlint/plugins';

export function isHeldBinding(outer: ESTree.Node): boolean {
  const { parent } = outer;
  if (parent?.type === 'MemberExpression') return parent.object === outer;
  if (parent?.type === 'AssignmentExpression') {
    const { left } = parent;
    return parent.right === outer && (left.type === 'Identifier' || left.type === 'ObjectPattern');
  }
  if (parent?.type === 'VariableDeclarator') {
    return parent.init === outer && parent.parent.parent?.type !== 'ExportNamedDeclaration';
  }
  return parent?.type === 'TSTypeQuery' || parent?.type === 'TSQualifiedName';
}
