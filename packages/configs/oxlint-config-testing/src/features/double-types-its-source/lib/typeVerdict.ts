import type { ESTree } from '@oxlint/plugins';
import type { DoubleMessageId } from '#src/features/double-types-its-source/doubleFindingTypes.ts';

function queryPath(expression: ESTree.Node): string[] | undefined {
  if (expression.type === 'Identifier') return [expression.name];
  if (expression.type !== 'TSQualifiedName') return undefined;
  const left = queryPath(expression.left);
  return left === undefined ? undefined : [...left, expression.right.name];
}

export function typeVerdict(
  type: ESTree.Node,
  real: string,
  name: string,
): DoubleMessageId | undefined {
  const path = type.type === 'TSTypeQuery' ? queryPath(type.exprName) : undefined;
  if (path?.[0] !== real) return 'wrappedType';
  return path.length === 2 && path[1] === name ? undefined : 'typedAgainstOtherExport';
}
