import type { ESTree } from '@oxlint/plugins';

export type DoubleMessageId =
  | 'missingTypeImport'
  | 'untypedExport'
  | 'typedAgainstOtherExport'
  | 'wrappedType'
  | 'castExport'
  | 'mockWithoutImplementation'
  | 'untypedMockFunction'
  | 'runnerNotImported'
  | 'forbiddenExportForm';

export type Finding = {
  node: ESTree.Node;
  messageId: DoubleMessageId;
  data: Record<string, string>;
};

export type RunnerImports = {
  known: Set<string>;
  bound: Set<string>;
};

export type ExportContext = {
  real: string;
  satisfied: Map<string, ESTree.TSSatisfiesExpression[]>;
  runners: RunnerImports;
};

export type MockCallRunner = { name: string; plain: boolean };

export type ExpectedSource = { display: string; accepted: string[] };
