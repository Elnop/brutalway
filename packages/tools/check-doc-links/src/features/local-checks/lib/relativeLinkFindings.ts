import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { MarkdownFile } from '#src/shared/features/markdown/MarkdownTypes.ts';
import { parseMarkdown } from '#src/shared/features/markdown-parsing/parseMarkdown.ts';
import { urlNodes } from '#src/shared/features/markdown-urls/urlNodes.ts';
import { localTarget } from '#src/features/local-checks/lib/localTarget.ts';
import type { LocalFinding } from '#src/features/local-checks/LocalChecksTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

export function relativeLinkFindings(doc: MarkdownFile, cwd: string): LocalFinding[] {
  return urlNodes(parseMarkdown(doc.content)).flatMap((node) => {
    if (!('url' in node)) return [];
    const target = localTarget(node.url);
    if (target === undefined || target.path === '') return [];
    const base = target.path.startsWith('/') ? cwd : dirname(join(cwd, doc.path));
    if (existsSync(join(base, target.path))) return [];
    const line = node.position?.start.line ?? 1;
    const message = fillMessage('brokenLink', { doc: doc.path, line, target: node.url });
    return [{ rule: 'broken-link' as const, doc: doc.path, line, target: node.url, message }];
  });
}
