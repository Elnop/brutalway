import type { ESTree } from '@oxlint/plugins';
import type {
  ExportContext,
  Finding,
} from '#src/features/double-types-its-source/lib/doubleTypes.ts';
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
  if (verdicts.some((entry) => entry.verdict === undefined)) return [];
  const [wrong] = verdicts;
  if (wrong?.verdict) return [{ node: wrong.statement, messageId: wrong.verdict, data }];
  return [{ node: declaration, messageId: 'untypedExport', data }];
}
