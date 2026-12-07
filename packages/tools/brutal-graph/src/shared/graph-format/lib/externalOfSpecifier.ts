import { BUILTIN_MODULES, NODE_PREFIX } from '#src/shared/graph-format/GraphConfig.ts';

export function externalOfSpecifier(
  packageName: string,
  specifier: string,
): { kind: 'package' | 'builtin'; name: string } {
  const bare = packageName.startsWith(NODE_PREFIX)
    ? packageName.slice(NODE_PREFIX.length)
    : packageName;
  const isBuiltin =
    specifier.startsWith(NODE_PREFIX) ||
    packageName.startsWith(NODE_PREFIX) ||
    BUILTIN_MODULES.has(bare);
  return isBuiltin
    ? { kind: 'builtin', name: `${NODE_PREFIX}${bare}` }
    : { kind: 'package', name: packageName };
}
