import { describe, expect, it } from 'vitest';
import type { LlmsPage } from '@/features/seo/types/LlmsTypes.ts';
import { llmsFullTxt } from '@/features/seo/lib/llmsFullTxt.ts';

const PAGES: LlmsPage[] = [
  { section: 'Optional', urlPath: '/o/', title: 'Last', description: '', markdown: 'LAST BODY' },
  { section: 'Docs', urlPath: '/docs/a/', title: 'First', description: '', markdown: 'FIRST BODY' },
];

describe('llmsFullTxt', () => {
  const text = llmsFullTxt(PAGES);

  it('holds each page markdown and canonical url once', () => {
    expect(text.match(/FIRST BODY/gu)).toHaveLength(1);
    expect(text.match(/Source: https:\/\/brutalway\.elnop\.dev\/docs\/a\//gu)).toHaveLength(1);
    expect(text).toContain('# First\n\nSource: https://brutalway.elnop.dev/docs/a/\n\nFIRST BODY');
  });

  it('separates pages with rules in llms.txt order', () => {
    expect(text).toContain('\n\n---\n\n');
    expect(text.indexOf('FIRST BODY')).toBeLessThan(text.indexOf('LAST BODY'));
  });
});
