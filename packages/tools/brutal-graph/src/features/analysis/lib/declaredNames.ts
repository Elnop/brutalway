import type { EcmaScriptModule, Node, Program } from 'oxc-parser';
import { FETCH_PACKAGES } from '#src/features/analysis/configs/ExternalsConfig.ts';
import { clientOf } from '#src/features/analysis/lib/clientOf.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';

function nameOf(node: Node | null | undefined): string[] {
  if (node?.type === 'Identifier') {
    return [node.name];
  }
  if (node?.type === 'AssignmentPattern') {
    return nameOf(node.left);
  }
  return node?.type === 'RestElement' ? nameOf(node.argument) : [];
}

function declarationNames(node: Node, isOwn: (node: Node) => boolean): string[] | null {
  if (node.type === 'VariableDeclarator') {
    return isOwn(node) ? [] : nameOf(node.id);
  }
  if (node.type === 'ClassDeclaration') {
    return nameOf(node.id);
  }
  if (
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression' ||
    node.type === 'ArrowFunctionExpression'
  ) {
    return [...nameOf(node.id), ...node.params.flatMap(nameOf)];
  }
  return null;
}

function importedNames(module: EcmaScriptModule): string[] {
  return module.staticImports
    .filter((statement) => {
      const specifier = statement.moduleRequest.value;
      return clientOf(specifier) === null && !FETCH_PACKAGES.includes(specifier);
    })
    .flatMap((statement) => statement.entries.map((entry) => entry.localName.value));
}

export function declaredNames(
  program: Program,
  module: EcmaScriptModule,
  isOwn: (node: Node) => boolean,
): Set<string> {
  const names = findNodes(program, (node) => declarationNames(node, isOwn)).flat();
  return new Set([...names, ...importedNames(module)]);
}
