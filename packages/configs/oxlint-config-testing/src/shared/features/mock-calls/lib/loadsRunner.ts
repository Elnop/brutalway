import type { ESTree } from '@oxlint/plugins';
import { mockVocabularyConfig } from '#src/shared/features/mock-calls/MockVocabularyConfig.ts';

function literalValue(node: ESTree.Node | undefined): string | undefined {
  if (node?.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node?.type === 'TemplateLiteral' && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined;
  }
  return undefined;
}

function loadedSpecifier(node: ESTree.Node): ESTree.Node | undefined | null {
  if (node.type === 'ImportExpression') return node.source;
  if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
    return node.callee.name === 'require' ? (node.arguments[0] ?? null) : undefined;
  }
  return undefined;
}

export function loadsRunner(node: ESTree.Node): boolean {
  const source = loadedSpecifier(node);
  if (source === undefined) return false;
  const specifier = literalValue(source ?? undefined);
  return specifier === undefined || mockVocabularyConfig.runnerModules.has(specifier);
}
