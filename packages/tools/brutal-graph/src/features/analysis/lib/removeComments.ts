import { endOfJsonString } from '#src/features/analysis/lib/endOfJsonString.ts';

function endOfLineComment(text: string, start: number): number {
  const end = text.indexOf('\n', start);
  return end === -1 ? text.length : end;
}

function endOfBlockComment(text: string, start: number): number {
  const end = text.indexOf('*/', start + 2);
  return end === -1 ? text.length : end + 2;
}

export function removeComments(text: string): string {
  let output = '';
  let index = 0;
  while (index < text.length) {
    const pair = text.slice(index, index + 2);
    if (text[index] === '"') {
      const end = endOfJsonString(text, index);
      output += text.slice(index, end);
      index = end;
    } else if (pair === '//') {
      index = endOfLineComment(text, index);
    } else if (pair === '/*') {
      index = endOfBlockComment(text, index);
    } else {
      output += text[index];
      index += 1;
    }
  }
  return output;
}
