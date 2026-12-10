import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withoutGitIgnored } from '#src/features/markdown-links/lib/withoutGitIgnored.ts';
import type { MarkdownFile } from '#src/shared/features/markdown/MarkdownTypes.ts';
import type { DocLinksSettings } from '#src/shared/features/settings/SettingsTypes.ts';

export function markdownFiles(cwd: string, settings: DocLinksSettings): MarkdownFile[] {
  const paths = new Set(
    settings.include.flatMap((pattern) => globSync(pattern, { cwd, exclude: settings.ignore })),
  );
  return withoutGitIgnored(cwd, [...paths])
    .toSorted()
    .map((path) => ({ path, content: readFileSync(join(cwd, path), 'utf8') }));
}
