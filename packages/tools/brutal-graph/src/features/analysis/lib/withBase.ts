import type { BaseUrl } from '#src/features/analysis/types/ExternalsTypes.ts';

const ABSOLUTE = /^(?:[a-z][a-z\d+.-]*:)?\/\//iu;
const TRAILING_SLASHES = /\/+$/u;
const LEADING_SLASHES = /^\/+/u;

export function withBase(text: string | null, { base, unresolvedBase }: BaseUrl): string | null {
  if (text === null || ABSOLUTE.test(text)) {
    return text;
  }
  if (unresolvedBase) {
    return null;
  }
  if (base === null) {
    return text;
  }
  return `${base.replace(TRAILING_SLASHES, '')}/${text.replace(LEADING_SLASHES, '')}`;
}
