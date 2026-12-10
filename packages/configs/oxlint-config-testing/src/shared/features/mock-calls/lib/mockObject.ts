import type { ESTree } from '@oxlint/plugins';
import type { MockObject } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function mockObject(node: ESTree.Node): MockObject | undefined {
  if (node.type !== 'Identifier') return undefined;
  if (node.name === 'jest' || node.name === 'vi' || node.name === 'mock') return node.name;
  return undefined;
}
