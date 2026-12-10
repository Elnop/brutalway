import type { ESTree } from '@oxlint/plugins';

export function propertyKeyName(property: {
  key: ESTree.Node;
  computed: boolean;
}): string | undefined {
  if (property.key.type === 'Identifier' && !property.computed) return property.key.name;
  if (property.key.type === 'Literal' && typeof property.key.value === 'string') {
    return property.key.value;
  }
  return undefined;
}
