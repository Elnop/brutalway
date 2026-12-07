import { EXTERNAL_KINDS } from '#src/features/app/AppConfig.ts';

export function canonicalKinds(kinds: readonly string[]): string[] {
  return EXTERNAL_KINDS.filter((kind) => kinds.includes(kind));
}
