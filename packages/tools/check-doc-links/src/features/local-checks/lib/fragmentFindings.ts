import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { MarkdownFile } from '#src/shared/features/markdown/MarkdownTypes.ts';
import { parseMarkdown } from '#src/shared/features/markdown-parsing/parseMarkdown.ts';
import { urlNodes } from '#src/shared/features/markdown-urls/urlNodes.ts';
import { anchorsOf } from '#src/features/local-checks/lib/anchorsOf.ts';
import { localTarget } from '#src/features/local-checks/lib/localTarget.ts';
import type { LocalFinding } from '#src/features/local-checks/LocalChecksTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';

function decodedFragment(fragment: string): string {
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

function targetContent(doc: MarkdownFile, path: string, cwd: string): string | undefined {
  if (path === '') return doc.content;
  if (!path.endsWith('.md')) return undefined;
  const base = path.startsWith('/') ? cwd : dirname(join(cwd, doc.path));
  const file = join(base, path);
  if (!existsSync(file) || !statSync(file).isFile()) return undefined;
  return readFileSync(file, 'utf8');
}

function targetFile(doc: MarkdownFile, path: string): string {
  return path === '' ? doc.path : path;
}

export function fragmentFindings(doc: MarkdownFile, cwd: string): LocalFinding[] {
  return urlNodes(parseMarkdown(doc.content)).flatMap((node) => {
    if (!('url' in node)) return [];
    const target = localTarget(node.url);
    if (target?.fragment === undefined || target.fragment === '') return [];
    const content = targetContent(doc, target.path, cwd);
    if (content === undefined) return [];
    const wanted = decodedFragment(target.fragment).toLowerCase();
    if (anchorsOf(content).has(wanted)) return [];
    const line = node.position?.start.line ?? 1;
    const message = fillMessage('brokenFragment', {
      doc: doc.path,
      line,
      target: node.url,
      file: targetFile(doc, target.path),
      fragment: target.fragment,
    });
    return [{ rule: 'broken-fragment' as const, doc: doc.path, line, target: node.url, message }];
  });
}
