import type { MarkdownFile } from '#src/shared/features/markdown/MarkdownTypes.ts';
import { parseMarkdown } from '#src/shared/features/markdown-parsing/parseMarkdown.ts';
import { urlNodes } from '#src/shared/features/markdown-urls/urlNodes.ts';
import type { ExternalLink } from '#src/shared/features/links/LinksTypes.ts';

export function externalLinks(doc: MarkdownFile): ExternalLink[] {
  return urlNodes(parseMarkdown(doc.content)).flatMap((node) =>
    'url' in node && /^https?:\/\//iu.test(node.url)
      ? [{ doc: doc.path, url: node.url, line: node.position?.start.line ?? 1 }]
      : [],
  );
}
