import type { Definition } from '@oxlint/plugins';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';
import type { MockKind } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function importedKind({ type, node, parent }: Definition): MockKind | undefined {
  if (type !== 'ImportBinding') return undefined;
  if (node.type === 'ImportSpecifier') {
    const imported = node.imported.type === 'Identifier' ? node.imported.name : '';
    return imported === 'jest' || imported === 'vi' || imported === 'mock' ? imported : undefined;
  }
  const fromRunner =
    parent?.type === 'ImportDeclaration' &&
    mockVocabularyConfig.runnerModules.has(parent.source.value);
  return node.type === 'ImportNamespaceSpecifier' && fromRunner ? 'namespace' : undefined;
}
