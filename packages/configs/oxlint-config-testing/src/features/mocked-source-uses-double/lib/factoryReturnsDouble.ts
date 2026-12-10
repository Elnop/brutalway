import type { ESTree } from '@oxlint/plugins';
import { loadedDoublePath } from '#src/features/mocked-source-uses-double/lib/loadedDoublePath.ts';

export function factoryReturnsDouble(factory: ESTree.Node | undefined, path: string): boolean {
  return (
    factory?.type === 'ArrowFunctionExpression' &&
    factory.params.length === 0 &&
    loadedDoublePath(factory.body) === path
  );
}
