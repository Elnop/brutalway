import type { ESTree } from '@oxlint/plugins';
import type { PatternEntry } from '#src/shared/features/mock-calls/mockCallTypes.ts';
import { propertyKeyName } from '#src/shared/features/mock-calls/lib/propertyKeyName.ts';

function targetOf(value: ESTree.Node): ESTree.Node {
  return value.type === 'AssignmentPattern' ? value.left : value;
}

export function patternEntries(pattern: ESTree.Node): PatternEntry[] {
  if (pattern.type !== 'ObjectPattern') return [];
  return pattern.properties.map((property) => {
    if (property.type !== 'Property') {
      return { property, name: undefined, local: undefined, nested: undefined };
    }
    const target = targetOf(property.value);
    return {
      property,
      name: propertyKeyName(property),
      local: target.type === 'Identifier' ? target : undefined,
      nested: target.type === 'ObjectPattern' ? target : undefined,
    };
  });
}
