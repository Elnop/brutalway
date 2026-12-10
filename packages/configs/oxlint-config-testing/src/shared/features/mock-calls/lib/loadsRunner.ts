import type { ESTree } from '@oxlint/plugins';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';

function literalValue(node: ESTree.Node | undefined): string | undefined {
  return node?.type === 'Literal' && typeof node.value === 'string' ? node.value : undefined;
}

export function loadsRunner(node: ESTree.Node): boolean {
  let specifier: string | undefined;
  if (node.type === 'ImportExpression') specifier = literalValue(node.source);
  if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
    specifier = node.callee.name === 'require' ? literalValue(node.arguments[0]) : undefined;
  }
  return specifier !== undefined && mockVocabularyConfig.runnerModules.has(specifier);
}
