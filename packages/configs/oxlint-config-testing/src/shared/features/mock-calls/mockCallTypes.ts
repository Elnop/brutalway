import type { ESTree } from '@oxlint/plugins';

export type MockObject = 'jest' | 'vi' | 'mock';

export type MockCall = {
  call: ESTree.CallExpression;
  object: MockObject;
  method: string;
};

export type MockCallHandlers = {
  onMock?: (mockCall: MockCall) => void;
  onPartial?: (node: ESTree.Node, name: string) => void;
};

export type MockAlias = { object: MockObject; method: string };
