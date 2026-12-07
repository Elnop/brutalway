import { describe, expect, it } from 'vitest';
import { redirectPage } from '@/features/seo/lib/redirectPage.ts';

describe('redirectPage', () => {
  it('refreshes toward the target and points the canonical at it', () => {
    const html = redirectPage('/docs/brutalway/README/');
    expect(html).toContain(
      '<meta http-equiv="refresh" content="0; url=/docs/brutalway/README/" />',
    );
    expect(html).toContain(
      '<link rel="canonical" href="https://brutalway.elnop.dev/docs/brutalway/README/" />',
    );
    expect(html).toContain('<meta name="robots" content="noindex" />');
  });

  it('shows a visible link to the target', () => {
    expect(redirectPage('/graph/')).toContain('<a href="/graph/">');
  });

  it('escapes the target', () => {
    const html = redirectPage('/a"b<c>&/');
    expect(html).not.toContain('"b<c>');
    expect(html).toContain('/a&quot;b&lt;c&gt;&amp;/');
  });
});
