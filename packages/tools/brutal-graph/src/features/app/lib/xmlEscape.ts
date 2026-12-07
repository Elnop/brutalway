const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

const REPLACEMENT = '\uFFFD';
const TAB = 0x9;
const LINE_FEED = 0xa;
const CARRIAGE_RETURN = 0xd;

function isXmlCharacter(code: number): boolean {
  return (
    code === TAB ||
    code === LINE_FEED ||
    code === CARRIAGE_RETURN ||
    (code >= 0x20 && code <= 0xd7ff) ||
    (code >= 0xe000 && code <= 0xfffd) ||
    (code >= 0x10000 && code <= 0x10ffff)
  );
}

function escapedCharacter(character: string): string {
  const code = character.codePointAt(0) ?? 0;
  return isXmlCharacter(code) ? (ENTITIES[character] ?? character) : REPLACEMENT;
}

export function xmlEscape(text: string): string {
  return Array.from(text, escapedCharacter).join('');
}
