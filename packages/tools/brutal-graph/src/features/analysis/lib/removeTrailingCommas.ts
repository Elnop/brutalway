import { endOfJsonString } from '#src/features/analysis/lib/endOfJsonString.ts';

function isTrailingComma(text: string, commaIndex: number): boolean {
  const rest = text.slice(commaIndex + 1).trimStart();
  return rest.startsWith('}') || rest.startsWith(']');
}

export function removeTrailingCommas(text: string): string {
  let output = '';
  let index = 0;
  while (index < text.length) {
    if (text[index] === '"') {
      const end = endOfJsonString(text, index);
      output += text.slice(index, end);
      index = end;
    } else {
      if (text[index] !== ',' || !isTrailingComma(text, index)) {
        output += text[index];
      }
      index += 1;
    }
  }
  return output;
}
