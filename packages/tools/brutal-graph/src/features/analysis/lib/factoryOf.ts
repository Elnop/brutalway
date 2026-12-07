import type { Node } from 'oxc-parser';
import type { Factory } from '#src/features/analysis/types/ExternalsTypes.ts';

export function factoryOf(node: Node): Factory | null {
  if (node.type !== 'VariableDeclarator' || node.id.type !== 'Identifier') {
    return null;
  }
  const call = node.init;
  if (!call || call.type !== 'CallExpression' || call.callee.type !== 'MemberExpression') {
    return null;
  }
  const { object, property, computed } = call.callee;
  if (computed || object.type !== 'Identifier' || property.type !== 'Identifier') {
    return null;
  }
  return {
    name: node.id.name,
    parent: object.name,
    method: property.name,
    options: call.arguments[0],
  };
}
