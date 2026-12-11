import type { ESTree } from '@oxlint/plugins';
import type {
  ExportContext,
  Finding,
} from '#src/features/double-types-its-source/lib/doubleTypes.ts';
import { mockCallFinding } from '#src/features/double-types-its-source/lib/mockCallFinding.ts';
import { realNamespaceOf } from '#src/features/double-types-its-source/lib/realNamespaceOf.ts';
import { runnerImports } from '#src/features/double-types-its-source/lib/runnerImports.ts';
import { satisfiedNames } from '#src/features/double-types-its-source/lib/satisfiedNames.ts';
import { statementFindings } from '#src/features/double-types-its-source/lib/statementFindings.ts';

type Source = { display: string; accepted: string[] };

export function doubleFindings(
  program: ESTree.Program,
  source: Source,
  calls: ESTree.CallExpression[],
): Finding[] {
  const real = realNamespaceOf(program, source.accepted);
  if (real === undefined) {
    return [{ node: program, messageId: 'missingTypeImport', data: { source: source.display } }];
  }
  const runners = runnerImports(program);
  const context: ExportContext = { real, satisfied: satisfiedNames(program), runners };
  return [
    ...program.body.flatMap((statement) => statementFindings(statement, context)),
    ...calls.flatMap((call) => mockCallFinding(call, runners) ?? []),
  ];
}
