import { describe, expect, it } from 'vitest';
import { robotsTxt } from '@/features/seo/lib/robotsTxt.ts';

describe('robotsTxt', () => {
  it('allows everything and links the sitemap', () => {
    expect(robotsTxt()).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://brutalway.elnop.dev/sitemap.xml\n',
    );
  });
});
