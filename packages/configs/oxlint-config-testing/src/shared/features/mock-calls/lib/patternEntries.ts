import type { ESTree } from '@oxlint/plugins';
import { propertyKeyName } from '#src/shared/features/mock-calls/lib/propertyKeyName.ts';

type PatternEntry = {
  property: ESTree.Node;
  name: string | undefined;
  local: ESTree.Node | undefined;
};

function localOf(value: ESTree.Node): ESTree.Node | undefined {
  if (value.type === 'Identifier') return value;
  if (value.type === 'AssignmentPattern' && value.left.type === 'Identifier') return value.left;
  return undefined;
}

export function patternEntries(pattern: ESTree.Node): PatternEntry[] {
  if (pattern.type !== 'ObjectPattern') return [];
  return pattern.properties.map((property) =>
    property.type === 'Property'
      ? { property, name: propertyKeyName(property), local: localOf(property.value) }
      : { property, name: undefined, local: undefined },
  );
}
