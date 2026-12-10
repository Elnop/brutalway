import type { ESTree } from '@oxlint/plugins';

export function isBindingOrKey(identifier: ESTree.IdentifierReference): boolean {
  const { parent } = identifier;
  if (parent?.type === 'AssignmentPattern') {
    return parent.left === identifier;
  }
  if (parent?.type === 'MemberExpression') {
    return parent.property === identifier && !parent.computed;
  }
  if (parent?.type !== 'Property') {
    return false;
  }
  return parent.value === identifier || (parent.key === identifier && !parent.computed);
}
