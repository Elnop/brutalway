import { Visitor } from 'oxc-parser';
import type { Program } from 'oxc-parser';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

export function findRequires(program: Program): RawImport[] {
  const requires: RawImport[] = [];
  const visitor = new Visitor({
    CallExpression(node) {
      const [argument] = node.arguments;
      if (
        node.callee.type === 'Identifier' &&
        node.callee.name === 'require' &&
        argument?.type === 'Literal' &&
        typeof argument.value === 'string'
      ) {
        requires.push({ specifier: argument.value, kind: 'require' });
      }
    },
  });
  visitor.visit(program);
  return requires;
}
