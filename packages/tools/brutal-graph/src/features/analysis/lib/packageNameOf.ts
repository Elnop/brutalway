import { isPathSpecifier } from '#src/features/analysis/lib/isPathSpecifier.ts';

export function packageNameOf(specifier: string): string | null {
  if (specifier === '' || specifier.startsWith('#') || isPathSpecifier(specifier)) {
    return null;
  }
  const segments = specifier.split('/');
  const scoped = specifier.startsWith('@');
  const name = segments.slice(0, scoped ? 2 : 1);
  if (name.some((segment) => segment === '') || (scoped && (name.length < 2 || name[0] === '@'))) {
    return null;
  }
  return name.join('/');
}
