import type { Node, Program } from 'oxc-parser';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { requiredClientOf } from '#src/features/analysis/lib/requiredClientOf.ts';
import type { ClientBinding, HttpClient } from '#src/features/analysis/types/ExternalsTypes.ts';

type Entry = [string, ClientBinding];

function destructuredEntries(id: Node, client: HttpClient): Entry[] {
  if (id.type !== 'ObjectPattern') {
    return [];
  }
  return id.properties.flatMap((property): Entry[] => {
    if (property.type !== 'Property' || property.key.type !== 'Identifier') {
      return [];
    }
    const local = property.value.type === 'Identifier' ? property.value.name : null;
    return local === null
      ? []
      : [[local, { client, imported: property.key.name, base: null, unresolvedBase: false }]];
  });
}

export function requiredBindings(program: Program): Entry[] {
  return findNodes(program, (node) => {
    if (node.type !== 'VariableDeclarator' || !node.init) {
      return null;
    }
    const client = requiredClientOf(node.init);
    if (client === null) {
      return null;
    }
    return node.id.type === 'Identifier'
      ? [
          [
            node.id.name,
            { client, imported: 'default', base: null, unresolvedBase: false },
          ] as Entry,
        ]
      : destructuredEntries(node.id, client);
  }).flat();
}
