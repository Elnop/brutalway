import type { ESTree } from '@oxlint/plugins';
import { factoryReturnsDouble } from '#src/features/mocked-source-uses-double/lib/factoryReturnsDouble.ts';
import { loadedDoublePath } from '#src/features/mocked-source-uses-double/lib/loadedDoublePath.ts';

export function returnsDouble(
  method: string,
  argument: ESTree.Node | undefined,
  path: string,
): boolean {
  if (method === 'setMock') {
    return argument?.type === 'CallExpression' && loadedDoublePath(argument) === path;
  }
  return factoryReturnsDouble(argument, path);
}
