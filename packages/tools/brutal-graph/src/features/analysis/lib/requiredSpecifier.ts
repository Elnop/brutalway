import type { Node } from 'oxc-parser';

export function requiredSpecifier(node: Node): string | null {
  if (node.type !== 'CallExpression') {
    return null;
  }
  const [argument] = node.arguments;
  if (
    node.callee.type === 'Identifier' &&
    node.callee.name === 'require' &&
    argument?.type === 'Literal' &&
    typeof argument.value === 'string'
  ) {
    return argument.value;
  }
  return null;
}
