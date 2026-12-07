import type { Node } from 'oxc-parser';
import { clientOf } from '#src/features/analysis/lib/clientOf.ts';
import { requiredSpecifier } from '#src/features/analysis/lib/requiredSpecifier.ts';
import type { HttpClient } from '#src/features/analysis/types/ExternalsTypes.ts';

export function requiredSpecifierOf(init: Node): string | null {
  const viaDefault =
    init.type === 'MemberExpression' &&
    !init.computed &&
    init.property.type === 'Identifier' &&
    init.property.name === 'default';
  return requiredSpecifier(viaDefault ? init.object : init);
}

export function requiredClientOf(init: Node): HttpClient | null {
  const specifier = requiredSpecifierOf(init);
  return specifier === null ? null : clientOf(specifier);
}
