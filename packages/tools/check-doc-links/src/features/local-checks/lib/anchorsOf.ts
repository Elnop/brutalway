import GithubSlugger from 'github-slugger';
import type { Nodes } from 'mdast';
import { toString } from 'mdast-util-to-string';
import { parseMarkdown } from '#src/shared/features/markdown-parsing/parseMarkdown.ts';

const HTML_ANCHOR = /<a\s[^>]*?\b(?:id|name)\s*=\s*["']([^"']+)["']/giu;

function anchorsInNode(node: Nodes, slugger: GithubSlugger): string[] {
  if (node.type === 'heading') return [slugger.slug(toString(node))];
  if (node.type === 'html') {
    return [...node.value.matchAll(HTML_ANCHOR)].map((match) => (match[1] ?? '').toLowerCase());
  }
  return 'children' in node ? node.children.flatMap((child) => anchorsInNode(child, slugger)) : [];
}

export function anchorsOf(content: string): Set<string> {
  return new Set(anchorsInNode(parseMarkdown(content), new GithubSlugger()));
}
