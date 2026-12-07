const ABSOLUTE = /^(?:[a-z][a-z\d+.-]*:)?\/\//iu;
const TRAILING_SLASHES = /\/+$/u;
const LEADING_SLASHES = /^\/+/u;

export function withBase(text: string | null, base: string | null): string | null {
  if (text === null || base === null || ABSOLUTE.test(text)) {
    return text;
  }
  return `${base.replace(TRAILING_SLASHES, '')}/${text.replace(LEADING_SLASHES, '')}`;
}
