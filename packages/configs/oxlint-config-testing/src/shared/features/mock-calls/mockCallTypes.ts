import type { ESTree } from '@oxlint/plugins';

export type MockObject = 'jest' | 'vi' | 'mock';

type MockAlias = { object: MockObject; method: string };

export type MockCall = {
  call: ESTree.CallExpression;
  object: MockObject;
  method: string;
};

export type MockScope = {
  objects: Map<string, MockObject>;
  namespaces: Set<string>;
  aliases: Map<string, MockAlias>;
};

export type MockCallHandlers = {
  onMock?: (mockCall: MockCall) => void;
  onPartial?: (node: ESTree.Node, name: string) => void;
  onIndirectMock?: (node: ESTree.Node, name: string) => void;
};
