import { describe, expect, it } from 'vitest';
import type { LlmsPage } from '@/features/seo/types/LlmsTypes.ts';
import { llmsTxt } from '@/features/seo/lib/llmsTxt.ts';

const PAGES: LlmsPage[] = [
  {
    section: 'Optional',
    urlPath: '/packages/x/CHANGELOG/',
    title: 'x changelog',
    description: 'History.',
    markdown: '# Changelog',
  },
  {
    section: 'Packages',
    urlPath: '/packages/x/README/',
    title: 'x [beta]',
    description: 'The x package.',
    markdown: '# x',
  },
  {
    section: 'Docs',
    urlPath: '/docs/brutalway/README/',
    title: 'brutalway',
    description: 'Templates.',
    markdown: '# brutalway',
  },
];

describe('llmsTxt', () => {
  const text = llmsTxt(PAGES);

  it('starts with the name and a summary quote', () => {
    const lines = text.split('\n');
    expect(lines[0]).toBe('# brutalway');
    expect(lines[2]?.startsWith('> ')).toBe(true);
  });

  it('links raw markdown files grouped by section', () => {
    expect(text).toContain(
      '- [brutalway](https://brutalway.elnop.dev/docs/brutalway/README.md): Templates.',
    );
    expect(text).toContain('- [x \\[beta\\]](https://brutalway.elnop.dev/packages/x/README.md)');
    expect(text.indexOf('## Docs')).toBeLessThan(text.indexOf('## Packages'));
  });

  it('keeps the optional pages under the last section only', () => {
    const optional = text.slice(text.indexOf('## Optional'));
    expect(optional).toContain('CHANGELOG.md');
    expect(text.slice(0, text.indexOf('## Optional'))).not.toContain('CHANGELOG');
    expect(text).not.toContain('## Templates');
  });
});
