const ESCAPED = /[<>&\u2028\u2029]/gu;

function unicodeEscape(character: string): string {
  return `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`;
}

export function serializePageData(data: object | undefined): string {
  return data === undefined ? '' : JSON.stringify(data).replaceAll(ESCAPED, unicodeEscape);
}
