import type { LlmsPage } from '@/features/seo/types/LlmsTypes.ts';
import { pagesBySection } from '@/features/seo/lib/pagesBySection.ts';
import { rawMarkdownPath } from '@/features/seo/lib/rawMarkdownPath.ts';
import { LANDING_DESCRIPTION, SITE_NAME } from '@/features/seo/SeoConfig.ts';
import { SITE_URL } from '@/shared/features/links/LinksConfig.ts';

function escapeLinkText(text: string): string {
  return text.replaceAll(/[[\]]/gu, (bracket) => `\\${bracket}`);
}

function listItem(page: LlmsPage): string {
  const link = `[${escapeLinkText(page.title)}](${SITE_URL}/${rawMarkdownPath(page.urlPath)})`;
  return page.description === '' ? `- ${link}` : `- ${link}: ${page.description}`;
}

export function llmsTxt(pages: LlmsPage[]): string {
  const sections = pagesBySection(pages).map(
    (group) => `## ${group.section}\n\n${group.pages.map(listItem).join('\n')}\n`,
  );
  return [`# ${SITE_NAME}\n\n> ${LANDING_DESCRIPTION}\n`, ...sections].join('\n');
}
