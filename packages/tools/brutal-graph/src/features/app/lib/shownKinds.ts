import { EXTERNAL_KINDS } from '#src/features/app/configs/AppConfig.ts';
import { canonicalKinds } from '#src/features/app/lib/canonicalKinds.ts';

export function shownKinds(kinds: readonly string[]): string[] {
  const known = canonicalKinds(kinds);
  const everything = known.length === EXTERNAL_KINDS.length;
  return known.length === 0 ? [] : [everything ? 'all' : known.join(',')];
}
