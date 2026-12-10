import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { packageRoot } from '#src/shared/features/package-root/packageRoot.ts';
import { stripExtension } from '#src/shared/features/strip-extension/stripExtension.ts';

const ALIASES = ['@/', '#src/', 'src/'];
const RELATIVE_SPECIFIER = /^\.\.?(?:\/|$)/u;

function resolvedIntoSrc(specifier: string, filename: string): string | undefined {
  const root = packageRoot(filename);
  if (root === undefined) return undefined;
  const fromSrc = relative(join(root, 'src'), resolve(dirname(filename), specifier));
  if (fromSrc === '' || fromSrc.startsWith('..') || isAbsolute(fromSrc)) return undefined;
  return fromSrc.split(sep).join('/');
}

export function srcPathOf(specifier: string, filename: string): string | undefined {
  const alias = ALIASES.find((prefix) => specifier.startsWith(prefix));
  if (alias !== undefined) return stripExtension(specifier.slice(alias.length));
  if (!RELATIVE_SPECIFIER.test(specifier) && !isAbsolute(specifier)) return undefined;
  const path = resolvedIntoSrc(specifier, filename);
  return path === undefined ? undefined : stripExtension(path);
}
