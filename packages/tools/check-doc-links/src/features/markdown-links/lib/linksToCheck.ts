import { externalLinks } from '#src/features/markdown-links/lib/externalLinks.ts';
import type { MarkdownFile } from '#src/shared/features/markdown/MarkdownTypes.ts';
import type { DocLinksSettings } from '#src/shared/features/settings/SettingsTypes.ts';
import type { ExternalLink } from '#src/shared/features/links/LinksTypes.ts';

export function linksToCheck(docs: MarkdownFile[], settings: DocLinksSettings): ExternalLink[] {
  const skipped = settings.skip.map((pattern) => new RegExp(pattern, 'u'));
  return docs
    .flatMap((doc) => externalLinks(doc))
    .filter((link) => !skipped.some((pattern) => pattern.test(link.url)));
}
