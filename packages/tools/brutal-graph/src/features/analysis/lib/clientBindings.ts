import type { EcmaScriptModule, Program } from 'oxc-parser';
import { HTTP_CLIENTS } from '#src/features/analysis/configs/ExternalsConfig.ts';
import type { ClientBinding, HttpClient } from '#src/features/analysis/types/ExternalsTypes.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { NODE_PREFIX } from '#src/shared/graph-format/GraphConfig.ts';
import { requiredSpecifier } from '#src/features/analysis/lib/requiredSpecifier.ts';

function clientOf(specifier: string): HttpClient | null {
  const name = specifier.startsWith(NODE_PREFIX) ? specifier.slice(NODE_PREFIX.length) : specifier;
  return Object.hasOwn(HTTP_CLIENTS, name) ? (HTTP_CLIENTS[name] ?? null) : null;
}

function importedName(kind: string, name: string | null): string {
  if (kind === 'Default') {
    return 'default';
  }
  return kind === 'Name' && name !== null ? name : 'namespace';
}

function importedBindings(module: EcmaScriptModule): [string, ClientBinding][] {
  return module.staticImports.flatMap((statement) => {
    const client = clientOf(statement.moduleRequest.value);
    if (client === null) {
      return [];
    }
    return statement.entries
      .filter((entry) => !entry.isType)
      .map((entry): [string, ClientBinding] => [
        entry.localName.value,
        { client, imported: importedName(entry.importName.kind, entry.importName.name) },
      ]);
  });
}

function requiredBindings(program: Program): [string, ClientBinding][] {
  return findNodes(program, (node) => {
    if (node.type !== 'VariableDeclarator' || node.id.type !== 'Identifier' || !node.init) {
      return null;
    }
    const specifier = requiredSpecifier(node.init);
    const client = specifier === null ? null : clientOf(specifier);
    return client === null
      ? null
      : ([node.id.name, { client, imported: 'default' }] as [string, ClientBinding]);
  });
}

export function clientBindings(
  program: Program,
  module: EcmaScriptModule,
): Map<string, ClientBinding> {
  return new Map([...importedBindings(module), ...requiredBindings(program)]);
}
