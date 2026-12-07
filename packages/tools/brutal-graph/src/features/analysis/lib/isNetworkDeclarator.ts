import type { Node } from 'oxc-parser';
import { FETCH_PACKAGES } from '#src/features/analysis/configs/ExternalsConfig.ts';
import { factoryOf } from '#src/features/analysis/lib/factoryOf.ts';
import {
  requiredClientOf,
  requiredSpecifierOf,
} from '#src/features/analysis/lib/requiredClientOf.ts';
import type { ClientBinding } from '#src/features/analysis/types/ExternalsTypes.ts';

function isFetchRequire(init: Node): boolean {
  const specifier = requiredSpecifierOf(init);
  return specifier !== null && FETCH_PACKAGES.includes(specifier);
}

export function isNetworkDeclarator(node: Node, bindings: Map<string, ClientBinding>): boolean {
  if (node.type !== 'VariableDeclarator' || !node.init) {
    return false;
  }
  if (requiredClientOf(node.init) !== null || isFetchRequire(node.init)) {
    return true;
  }
  const factory = factoryOf(node);
  const parent = factory === null ? undefined : bindings.get(factory.parent);
  return factory !== null && (parent?.client.factories.includes(factory.method) ?? false);
}
