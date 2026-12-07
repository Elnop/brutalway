import type { EcmaScriptModule, Node, Program } from 'oxc-parser';
import { FETCH_PACKAGES } from '#src/features/analysis/configs/ExternalsConfig.ts';
import { clientOf } from '#src/features/analysis/lib/clientOf.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';

function patternNames(node: Node | null | undefined): string[] {
  if (node === null || node === undefined) {
    return [];
  }
  if (node.type === 'Identifier') {
    return [node.name];
  }
  if (node.type === 'ObjectPattern') {
    return node.properties.flatMap((property) =>
      patternNames(property.type === 'RestElement' ? property.argument : property.value),
    );
  }
  if (node.type === 'ArrayPattern') {
    return node.elements.flatMap(patternNames);
  }
  if (node.type === 'AssignmentPattern') {
    return patternNames(node.left);
  }
  return node.type === 'RestElement' ? patternNames(node.argument) : [];
}

function declarationNames(node: Node, bound: Set<string>): string[] | null {
  if (node.type === 'VariableDeclarator') {
    return patternNames(node.id).filter((name) => !bound.has(name));
  }
  if (node.type === 'ClassDeclaration') {
    return patternNames(node.id);
  }
  if (
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression' ||
    node.type === 'ArrowFunctionExpression'
  ) {
    return [...patternNames(node.id), ...node.params.flatMap(patternNames)];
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
  bound: Set<string>,
): Set<string> {
  const names = findNodes(program, (node) => declarationNames(node, bound)).flat();
  return new Set([...names, ...importedNames(module)]);
}
