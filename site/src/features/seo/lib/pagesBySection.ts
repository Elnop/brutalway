import type { LlmsPage, LlmsSection } from '@/features/seo/types/LlmsTypes.ts';
import { LLMS_SECTIONS } from '@/features/seo/SeoConfig.ts';

export function pagesBySection(pages: LlmsPage[]): { section: LlmsSection; pages: LlmsPage[] }[] {
  return LLMS_SECTIONS.map((section) => ({
    section,
    pages: pages.filter((page) => page.section === section),
  })).filter((group) => group.pages.length > 0);
}
