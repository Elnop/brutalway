import { EXTERNAL_KINDS } from '#src/features/app/configs/AppConfig.ts';

export function canonicalKinds(kinds: readonly string[]): string[] {
  return EXTERNAL_KINDS.filter((kind) => kinds.includes(kind));
}
