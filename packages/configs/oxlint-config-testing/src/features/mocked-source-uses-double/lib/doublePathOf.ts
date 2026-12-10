import { stripExtension } from '#src/shared/features/strip-extension/stripExtension.ts';

const DOUBLE_PREFIXES = ['@test-support/mocks/', '#test-support/mocks/'];

export function doublePathOf(specifier: string | undefined): string | undefined {
  const prefix = DOUBLE_PREFIXES.find((candidate) => specifier?.startsWith(candidate));
  if (specifier === undefined || prefix === undefined) return undefined;
  return stripExtension(specifier.slice(prefix.length));
}
