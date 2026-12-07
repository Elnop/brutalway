import type { Node, Program } from 'oxc-parser';
import { clientOf } from '#src/features/analysis/lib/clientOf.ts';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { requiredSpecifier } from '#src/features/analysis/lib/requiredSpecifier.ts';
import type { ClientBinding, HttpClient } from '#src/features/analysis/types/ExternalsTypes.ts';

type Entry = [string, ClientBinding];

function requiredClientOf(init: Node): { client: HttpClient; viaDefault: boolean } | null {
  const viaDefault =
    init.type === 'MemberExpression' &&
    !init.computed &&
    init.property.type === 'Identifier' &&
    init.property.name === 'default';
  const specifier = requiredSpecifier(viaDefault ? init.object : init);
  const client = specifier === null ? null : clientOf(specifier);
  return client === null ? null : { client, viaDefault };
}

function destructuredEntries(id: Node, client: HttpClient): Entry[] {
  if (id.type !== 'ObjectPattern') {
    return [];
  }
  return id.properties.flatMap((property): Entry[] => {
    if (property.type !== 'Property' || property.key.type !== 'Identifier') {
      return [];
    }
    const local = property.value.type === 'Identifier' ? property.value.name : null;
    return local === null ? [] : [[local, { client, imported: property.key.name, base: null }]];
  });
}

export function requiredBindings(program: Program): Entry[] {
  return findNodes(program, (node) => {
    if (node.type !== 'VariableDeclarator' || !node.init) {
      return null;
    }
    const required = requiredClientOf(node.init);
    if (required === null) {
      return null;
    }
    const { client } = required;
    return node.id.type === 'Identifier'
      ? [[node.id.name, { client, imported: 'default', base: null }] as Entry]
      : destructuredEntries(node.id, client);
  }).flat();
}
