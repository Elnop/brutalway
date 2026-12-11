import type { ESTree } from '@oxlint/plugins';

export function satisfiedNames(
  program: ESTree.Program,
): Map<string, ESTree.TSSatisfiesExpression[]> {
  const satisfied = new Map<string, ESTree.TSSatisfiesExpression[]>();
  for (const statement of program.body) {
    if (statement.type !== 'ExpressionStatement') continue;
    const { expression } = statement;
    if (expression.type !== 'TSSatisfiesExpression') continue;
    if (expression.expression.type !== 'Identifier') continue;
    const name = expression.expression.name;
    satisfied.set(name, [...(satisfied.get(name) ?? []), expression]);
  }
  return satisfied;
}
