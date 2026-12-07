import { describe, expect, it } from 'vitest';
import { sectionHomeRoute } from '@/features/seo/lib/sectionHomeRoute.ts';

describe('sectionHomeRoute', () => {
  it('returns the home page of a section when it is built', () => {
    expect(sectionHomeRoute('/docs', new Set(['/docs/brutalway/README/']))).toBe(
      '/docs/brutalway/README/',
    );
  });

  it('throws when the home page is not built', () => {
    expect(() => sectionHomeRoute('/docs', new Set())).toThrow('/docs/brutalway/README/');
  });

  it('throws for an unknown section', () => {
    expect(() => sectionHomeRoute('/other', new Set())).toThrow('/other');
  });
});
