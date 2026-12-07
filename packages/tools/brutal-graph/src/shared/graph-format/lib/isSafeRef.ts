import { MAX_REF_LENGTH } from '#src/shared/graph-format/GraphConfig.ts';

const SPACE = 0x20;
const DELETE = 0x7f;

function isPrintable(character: string): boolean {
  const code = character.charCodeAt(0);
  return code > SPACE && code !== DELETE;
}

export function isSafeRef(text: string): boolean {
  return (
    text !== '' &&
    text.length <= MAX_REF_LENGTH &&
    !text.startsWith('-') &&
    text.split('').every(isPrintable)
  );
}
