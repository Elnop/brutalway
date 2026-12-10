import { pagesBySection } from '@/features/seo/lib/pagesBySection.ts';
import type { LlmsPage } from '@/features/seo/types/LlmsTypes.ts';
import { SITE_URL } from '@/shared/features/links/LinksConfig.ts';

function section(page: LlmsPage): string {
  return `# ${page.title}\n\nSource: ${SITE_URL}${page.urlPath}\n\n${page.markdown}`;
}

export function llmsFullTxt(pages: LlmsPage[]): string {
  const ordered = pagesBySection(pages).flatMap((group) => group.pages);
  return `${ordered.map(section).join('\n\n---\n\n')}\n`;
}
