import type { Node } from 'oxc-parser';
import { URL_OPTION_KEY } from '#src/features/analysis/configs/ExternalsConfig.ts';

function keyName(key: Node): string | null {
  if (key.type === 'Identifier') {
    return key.name;
  }
  return key.type === 'Literal' && typeof key.value === 'string' ? key.value : null;
}

function urlOption(options: Node): Node | null {
  if (options.type !== 'ObjectExpression') {
    return null;
  }
  for (const property of options.properties) {
    if (
      property.type === 'Property' &&
      !property.computed &&
      keyName(property.key) === URL_OPTION_KEY
    ) {
      return property.value;
    }
  }
  return null;
}

export function urlArgumentOf(argument: Node | undefined): Node | null {
  if (argument === undefined || argument.type === 'SpreadElement') {
    return null;
  }
  return argument.type === 'ObjectExpression' ? urlOption(argument) : argument;
}
