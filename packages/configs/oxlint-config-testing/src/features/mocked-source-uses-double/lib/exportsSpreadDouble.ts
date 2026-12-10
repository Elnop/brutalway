import type { ESTree } from '@oxlint/plugins';
import { propertyKeyName } from '#src/shared/features/mock-calls/lib/propertyKeyName.ts';

export function exportsSpreadDouble(
  options: ESTree.Node | undefined,
  path: string,
  imports: Map<string, string | undefined>,
): boolean {
  if (options?.type !== 'ObjectExpression' || options.properties.length !== 1) {
    return false;
  }
  const [option] = options.properties;
  if (option?.type !== 'Property' || propertyKeyName(option) !== 'exports') {
    return false;
  }
  if (option.value.type !== 'ObjectExpression' || option.value.properties.length !== 1) {
    return false;
  }
  const [entry] = option.value.properties;
  return (
    entry?.type === 'SpreadElement' &&
    entry.argument.type === 'Identifier' &&
    imports.get(entry.argument.name) === path
  );
}
