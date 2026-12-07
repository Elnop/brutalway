import type { Node, Program } from 'oxc-parser';
import { BASE_URL_KEYS } from '#src/features/analysis/configs/ExternalsConfig.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { optionValueOf } from '#src/features/analysis/lib/optionValueOf.ts';
import { urlTextOf } from '#src/features/analysis/lib/urlTextOf.ts';
import type { ClientBinding } from '#src/features/analysis/types/ExternalsTypes.ts';

type Factory = { name: string; parent: string; method: string; options: Node | undefined };

function baseOf(options: Node | undefined): string | null {
  for (const key of BASE_URL_KEYS) {
    const value = optionValueOf(options, key);
    if (value !== null) {
      return urlTextOf(value);
    }
  }
  return null;
}

function factoryOf(node: Node): Factory | null {
  if (node.type !== 'VariableDeclarator' || node.id.type !== 'Identifier') {
    return null;
  }
  const call = node.init;
  if (!call || call.type !== 'CallExpression' || call.callee.type !== 'MemberExpression') {
    return null;
  }
  const { object, property, computed } = call.callee;
  if (computed || object.type !== 'Identifier' || property.type !== 'Identifier') {
    return null;
  }
  return {
    name: node.id.name,
    parent: object.name,
    method: property.name,
    options: call.arguments[0],
  };
}

export function addInstanceBindings(program: Program, bindings: Map<string, ClientBinding>): void {
  for (const factory of findNodes(program, factoryOf)) {
    const parent = bindings.get(factory.parent);
    if (parent !== undefined && parent.client.factories.includes(factory.method)) {
      const imported = parent.client.callable[0] ?? 'default';
      bindings.set(factory.name, {
        client: parent.client,
        imported,
        base: baseOf(factory.options) ?? parent.base,
      });
    }
  }
}
