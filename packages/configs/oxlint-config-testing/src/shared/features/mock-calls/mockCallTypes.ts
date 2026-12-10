import type { ESTree, Reference, Variable } from '@oxlint/plugins';

export type MockObject = 'jest' | 'vi' | 'mock';

export type MockKind = MockObject | 'namespace';

export type PatternKind = MockKind | 'test';

type MockAlias = { object: MockObject; method: string };

export type MockCall = {
  call: ESTree.CallExpression;
  object: MockObject;
  method: string;
};

export type MockBindings = {
  kinds: Map<unknown, MockKind>;
  aliases: Map<unknown, MockAlias>;
  references: Map<number, Reference>;
  declarations: Map<number, Variable>;
};

export type MockCollection = {
  members: ESTree.MemberExpression[];
  calls: ESTree.CallExpression[];
  imports: ESTree.ImportExpression[];
  identifiers: Map<number, ESTree.IdentifierReference>;
  declarators: ESTree.VariableDeclarator[];
  assignments: ESTree.AssignmentExpression[];
  functions: (ESTree.Function | ESTree.ArrowFunctionExpression)[];
};

export type MockCallHandlers = {
  onMock?: (mockCall: MockCall) => void;
  onPartial?: (node: ESTree.Node, name: string) => void;
  onIndirectMock?: (node: ESTree.Node, name: string) => void;
  onRunnerReach?: (node: ESTree.Node) => void;
};

export type PatternEntry = {
  property: ESTree.Node;
  name: string | undefined;
  local: ESTree.Node | undefined;
  nested: ESTree.Node | undefined;
};
