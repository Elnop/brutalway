import type { ESTree } from '@oxlint/plugins';
import { doublePathOf } from '#src/features/mocked-source-uses-double/lib/doublePathOf.ts';

export function namespaceImports(program: ESTree.Program): Map<string, string | undefined> {
  const imports = new Map<string, string | undefined>();
  for (const statement of program.body) {
    if (statement.type !== 'ImportDeclaration' || statement.importKind === 'type') continue;
    for (const specifier of statement.specifiers) {
      if (specifier.type === 'ImportNamespaceSpecifier') {
        imports.set(specifier.local.name, doublePathOf(statement.source.value));
      }
    }
  }
  return imports;
}
