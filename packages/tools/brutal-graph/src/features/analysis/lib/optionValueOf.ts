import type { Node } from 'oxc-parser';

function keyName(key: Node): string | null {
  if (key.type === 'Identifier') {
    return key.name;
  }
  return key.type === 'Literal' && typeof key.value === 'string' ? key.value : null;
}

export function optionValueOf(options: Node | undefined, key: string): Node | null {
  if (options === undefined || options.type !== 'ObjectExpression') {
    return null;
  }
  for (const property of options.properties) {
    if (property.type === 'Property' && !property.computed && keyName(property.key) === key) {
      return property.value;
    }
  }
  return null;
}
