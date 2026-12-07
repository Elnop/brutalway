import {
  PLACEHOLDER_CLOSE,
  PLACEHOLDER_OPEN,
} from '#src/features/analysis/configs/ExternalsConfig.ts';
import type { Node } from 'oxc-parser';

function unwrapped(node: Node): Node {
  let current = node;
  while (
    current.type === 'ParenthesizedExpression' ||
    current.type === 'TSAsExpression' ||
    current.type === 'TSSatisfiesExpression' ||
    current.type === 'TSNonNullExpression' ||
    current.type === 'TSTypeAssertion'
  ) {
    current = current.expression;
  }
  return current;
}

function placeholderName(node: Node): string {
  if (node.type === 'Identifier') {
    return node.name;
  }
  if (node.type === 'MemberExpression' && !node.computed && node.property.type === 'Identifier') {
    return node.property.name;
  }
  return 'param';
}

function placeholderOf(node: Node): string {
  return `${PLACEHOLDER_OPEN}${placeholderName(node)}${PLACEHOLDER_CLOSE}`;
}

function textPieces(raw: Node): string[] {
  const node = unwrapped(raw);
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return [node.value];
  }
  if (node.type === 'TemplateLiteral') {
    return node.quasis.flatMap((quasi, index) => {
      const expression = node.expressions[index];
      const text = quasi.value.cooked ?? quasi.value.raw;
      return expression === undefined ? [text] : [text, placeholderOf(unwrapped(expression))];
    });
  }
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    return [...textPieces(node.left), ...textPieces(node.right)];
  }
  return [placeholderOf(node)];
}

export function urlTextOf(node: Node): string | null {
  const text = textPieces(node).join('');
  return text === '' || text.startsWith(PLACEHOLDER_OPEN) ? null : text;
}
