import { describe, expect, it } from 'vitest';
import { rawMarkdownPath } from '@/features/seo/lib/rawMarkdownPath.ts';

describe('rawMarkdownPath', () => {
  it('turns a page url into a markdown file path', () => {
    expect(rawMarkdownPath('/docs/brutalway/README/')).toBe('docs/brutalway/README.md');
    expect(rawMarkdownPath('/docs/brutalway/roadmap/')).toBe('docs/brutalway/roadmap.md');
  });

  it('keeps percent-encoding', () => {
    expect(rawMarkdownPath('/docs/brutalway/docs/a%20b/')).toBe('docs/brutalway/docs/a%20b.md');
  });
});
