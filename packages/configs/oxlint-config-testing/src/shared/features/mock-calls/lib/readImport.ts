import type { ESTree } from '@oxlint/plugins';
import type { MockScope } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function readImport(declaration: ESTree.ImportDeclaration, scope: MockScope): void {
  for (const specifier of declaration.specifiers) {
    if (specifier.type === 'ImportNamespaceSpecifier') scope.namespaces.add(specifier.local.name);
    if (specifier.type !== 'ImportSpecifier') continue;
    const imported = specifier.imported.type === 'Identifier' ? specifier.imported.name : '';
    if (imported === 'jest' || imported === 'vi' || imported === 'mock') {
      scope.objects.set(specifier.local.name, imported);
    }
  }
}
