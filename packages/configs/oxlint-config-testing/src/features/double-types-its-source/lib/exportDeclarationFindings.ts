import type { ESTree } from '@oxlint/plugins';
import type {
  ExportContext,
  Finding,
} from '#src/features/double-types-its-source/doubleFindingTypes.ts';
import { functionFinding } from '#src/features/double-types-its-source/lib/functionFinding.ts';
import { initializerVerdict } from '#src/features/double-types-its-source/lib/initializerVerdict.ts';

function forbidden(node: ESTree.Node): Finding[] {
  return [{ node, messageId: 'forbiddenExportForm', data: {} }];
}

function declaratorFinding(
  declarator: ESTree.VariableDeclarator,
  context: ExportContext,
): Finding[] {
  if (declarator.id.type !== 'Identifier') return forbidden(declarator);
  const name = declarator.id.name;
  const messageId = declarator.init
    ? initializerVerdict(declarator.init, name, context)
    : 'untypedExport';
  return messageId ? [{ node: declarator, messageId, data: { name } }] : [];
}

export function exportDeclarationFindings(
  declaration: ESTree.Node,
  context: ExportContext,
): Finding[] {
  if (declaration.type === 'VariableDeclaration') {
    return declaration.declarations.flatMap((declarator) => declaratorFinding(declarator, context));
  }
  if (declaration.type === 'FunctionDeclaration' && declaration.id) {
    return functionFinding(declaration, declaration.id.name, context);
  }
  return forbidden(declaration);
}
