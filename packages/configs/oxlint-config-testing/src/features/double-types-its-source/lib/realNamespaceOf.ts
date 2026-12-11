import type { ESTree } from '@oxlint/plugins';
import { stripExtension } from '#src/shared/features/src-path/lib/stripExtension.ts';

function namespaceNameOf(statement: ESTree.Node, accepted: string[]): string | undefined {
  if (statement.type !== 'ImportDeclaration' || statement.importKind !== 'type') return undefined;
  const [specifier] = statement.specifiers;
  if (statement.specifiers.length !== 1 || specifier?.type !== 'ImportNamespaceSpecifier') {
    return undefined;
  }
  return accepted.includes(stripExtension(statement.source.value))
    ? specifier.local.name
    : undefined;
}

export function realNamespaceOf(program: ESTree.Program, accepted: string[]): string | undefined {
  for (const statement of program.body) {
    const name = namespaceNameOf(statement, accepted);
    if (name !== undefined) return name;
  }
  return undefined;
}
