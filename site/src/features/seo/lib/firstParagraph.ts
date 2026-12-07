import { DESCRIPTION_MAX_LENGTH, ELLIPSIS } from '@/features/seo/SeoConfig.ts';

const FENCED_CODE = /^[ \t]*(```|~~~)[\s\S]*?(?:^[ \t]*\1.*$|(?![\s\S]))/gmu;
const NON_PROSE_BLOCK = /^\s*(#{1,6}\s|\||>|[-*+]\s|\d+[.)]\s|={3,}|-{3,}|\*{3,})/u;

function proseBlocks(markdown: string): string[] {
  return markdown.replaceAll(FENCED_CODE, '\n\n').split(/\n[ \t]*\n/u);
}

function plainText(block: string): string {
  return block
    .replaceAll(/<!--[\s\S]*?-->/gu, ' ')
    .replaceAll(/!\[[^\]]*\]\([^)]*\)/gu, ' ')
    .replaceAll(/!\[[^\]]*\]\[[^\]]*\]/gu, ' ')
    .replaceAll(/\[([^\]]*)\]\([^)]*\)/gu, '$1')
    .replaceAll(/\[([^\]]*)\]\[[^\]]*\]/gu, '$1')
    .replaceAll(/<[^>]*>/gu, ' ')
    .replaceAll(/`+([^`]*)`+/gu, '$1')
    .replaceAll(/(\*\*|__)(.+?)\1/gu, '$2')
    .replaceAll(/\*([^*]+)\*/gu, '$1')
    .replaceAll(/(^|\W)_([^_]+)_(?=\W|$)/gu, '$1$2')
    .replaceAll(/\s+/gu, ' ')
    .trim();
}

function truncated(text: string): string {
  if (text.length <= DESCRIPTION_MAX_LENGTH) return text;
  const room = text.slice(0, DESCRIPTION_MAX_LENGTH - ELLIPSIS.length + 1);
  const lastSpace = room.lastIndexOf(' ');
  const cut = lastSpace > 0 ? room.slice(0, lastSpace) : room.slice(0, -1);
  return `${cut.replaceAll(/[\s,;:.-]+$/gu, '')}${ELLIPSIS}`;
}

export function firstParagraph(markdown: string, fallback: string): string {
  for (const block of proseBlocks(markdown)) {
    if (NON_PROSE_BLOCK.test(block)) continue;
    const text = plainText(block);
    if (text !== '') return truncated(text);
  }
  return fallback;
}
