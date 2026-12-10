import type { MarkdownFile } from '#src/shared/features/markdown/MarkdownTypes.ts';
import type { DocLinksSettings } from '#src/shared/features/settings/SettingsTypes.ts';
import { relativeLinkFindings } from '#src/features/local-checks/lib/relativeLinkFindings.ts';
import { fragmentFindings } from '#src/features/local-checks/lib/fragmentFindings.ts';
import { codePathFindings } from '#src/features/local-checks/lib/codePathFindings.ts';
import type { LocalFinding } from '#src/features/local-checks/LocalChecksTypes.ts';

export function localFindings(
  docs: MarkdownFile[],
  cwd: string,
  settings: DocLinksSettings,
): LocalFinding[] {
  return docs
    .flatMap((doc) => [
      ...relativeLinkFindings(doc, cwd),
      ...fragmentFindings(doc, cwd),
      ...codePathFindings(doc, cwd, settings.pathPrefixes),
    ])
    .filter(({ target }) => !settings.ignoreTargets.includes(target));
}
