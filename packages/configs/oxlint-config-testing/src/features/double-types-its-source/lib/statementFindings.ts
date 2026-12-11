import type { ESTree } from '@oxlint/plugins';
import type {
  ExportContext,
  Finding,
} from '#src/features/double-types-its-source/doubleFindingTypes.ts';
import { exportDeclarationFindings } from '#src/features/double-types-its-source/lib/exportDeclarationFindings.ts';
import { functionFinding } from '#src/features/double-types-its-source/lib/functionFinding.ts';
import { initializerVerdict } from '#src/features/double-types-its-source/lib/initializerVerdict.ts';

function defaultFindings(declaration: ESTree.Node, context: ExportContext): Finding[] {
  const data = { name: 'default' };
  if (declaration.type === 'FunctionDeclaration') {
    return functionFinding(declaration, 'default', context);
  }
  if (declaration.type === 'ClassDeclaration') {
    return [{ node: declaration, messageId: 'forbiddenExportForm', data }];
  }
  if (declaration.type === 'TSInterfaceDeclaration') return [];
  const messageId = initializerVerdict(declaration, 'default', context);
  return messageId ? [{ node: declaration, messageId, data }] : [];
}

export function statementFindings(statement: ESTree.Node, context: ExportContext): Finding[] {
  if (statement.type === 'ExportDefaultDeclaration') {
    return defaultFindings(statement.declaration, context);
  }
  if (statement.type === 'ExportAllDeclaration') {
    return [{ node: statement, messageId: 'forbiddenExportForm', data: {} }];
  }
  if (statement.type !== 'ExportNamedDeclaration') return [];
  if (statement.exportKind === 'type') return [];
  if (statement.declaration) return exportDeclarationFindings(statement.declaration, context);
  const typeOnly =
    !statement.source && statement.specifiers.every((specifier) => specifier.exportKind === 'type');
  if (typeOnly) return [];
  return [{ node: statement, messageId: 'forbiddenExportForm', data: {} }];
}
