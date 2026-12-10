import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Nodes } from 'mdast';
import type { MarkdownFile } from '#src/shared/features/markdown/MarkdownTypes.ts';
import { parseMarkdown } from '#src/shared/features/markdown-parsing/parseMarkdown.ts';
import { PATTERN_CHARACTERS } from '#src/features/local-checks/LocalChecksConfig.ts';
import type { LocalFinding } from '#src/features/local-checks/LocalChecksTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

type InlineCode = Extract<Nodes, { type: 'inlineCode' }>;

function inlineCodes(node: Nodes): InlineCode[] {
  if (node.type === 'inlineCode') return [node];
  return 'children' in node ? node.children.flatMap((child) => inlineCodes(child)) : [];
}

function pathOf(value: string, prefixes: readonly string[]): string | undefined {
  const prefix = prefixes.find((candidate) => value.startsWith(candidate));
  if (prefix === undefined || value === prefix) return undefined;
  if (!/^\S+$/u.test(value) || PATTERN_CHARACTERS.test(value)) return undefined;
  return value.split(/[:#]/u)[0];
}

export function codePathFindings(
  doc: MarkdownFile,
  cwd: string,
  prefixes: readonly string[],
): LocalFinding[] {
  return inlineCodes(parseMarkdown(doc.content)).flatMap((node) => {
    const path = pathOf(node.value, prefixes);
    if (path === undefined || existsSync(join(cwd, path))) return [];
    const line = node.position?.start.line ?? 1;
    const message = fillMessage('missingPath', { doc: doc.path, line, target: node.value });
    return [{ rule: 'missing-path' as const, doc: doc.path, line, target: node.value, message }];
  });
}
