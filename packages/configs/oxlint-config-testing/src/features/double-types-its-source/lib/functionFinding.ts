import type { ESTree } from '@oxlint/plugins';
import type {
  ExportContext,
  Finding,
} from '#src/features/double-types-its-source/doubleFindingTypes.ts';
import { typeVerdict } from '#src/features/double-types-its-source/lib/typeVerdict.ts';

export function functionFinding(
  declaration: ESTree.Function,
  exportName: string,
  context: ExportContext,
): Finding[] {
  const data = { name: exportName };
  const statements = declaration.id ? (context.satisfied.get(declaration.id.name) ?? []) : [];
  const verdicts = statements.map((statement) => ({
    statement,
    verdict: typeVerdict(statement.typeAnnotation, context.real, exportName),
  }));
  const wrong = verdicts.flatMap(({ statement, verdict }) =>
    verdict ? [{ node: statement, messageId: verdict, data }] : [],
  );
  if (wrong.length > 0) return wrong;
  if (verdicts.length > 0) return [];
  return [{ node: declaration, messageId: 'untypedExport', data }];
}
