import { describe, expect, it } from 'vitest';
import type { PageMeta } from '@/features/seo/types/PageMetaTypes.ts';
import { renderHead } from '@/features/seo/lib/renderHead.ts';

const META: PageMeta = {
  title: 'A & "B" <c> \'d\'',
  description: 'Desc & "quotes" <tags>',
  canonicalUrl: 'https://brutalway.elnop.dev/docs/a/b/',
  ogType: 'article',
  jsonLd: [],
  modifiedAt: undefined,
  robots: undefined,
};

describe('renderHead', () => {
  it('escapes the title in the title element and in og:title', () => {
    const head = renderHead(META);
    const escaped = 'A &amp; &quot;B&quot; &lt;c&gt; &#39;d&#39;';
    expect(head).toContain(`<title>${escaped}</title>`);
    expect(head).toContain(`<meta property="og:title" content="${escaped}" />`);
    expect(head).toContain(`<meta name="twitter:title" content="${escaped}" />`);
  });

  it('escapes the description', () => {
    expect(renderHead(META)).toContain(
      '<meta name="description" content="Desc &amp; &quot;quotes&quot; &lt;tags&gt;" />',
    );
  });

  it('emits canonical, open graph and twitter tags', () => {
    const head = renderHead(META);
    expect(head).toContain('<link rel="canonical" href="https://brutalway.elnop.dev/docs/a/b/" />');
    expect(head).toContain('<meta property="og:type" content="article" />');
    expect(head).toContain(
      '<meta property="og:url" content="https://brutalway.elnop.dev/docs/a/b/" />',
    );
    expect(head).toContain(
      '<meta property="og:image" content="https://brutalway.elnop.dev/og-image.png" />',
    );
    expect(head).toContain('<meta property="og:site_name" content="brutalway" />');
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(head).toContain(
      '<meta name="twitter:image" content="https://brutalway.elnop.dev/og-image.png" />',
    );
  });

  it('has no robots tag when robots is undefined', () => {
    expect(renderHead(META)).not.toContain('name="robots"');
  });

  it('emits the robots tag when set', () => {
    expect(renderHead({ ...META, robots: 'noindex' })).toContain(
      '<meta name="robots" content="noindex" />',
    );
  });

  it('serializes one JSON-LD script per entry without a raw closing script tag', () => {
    const head = renderHead({
      ...META,
      jsonLd: [{ headline: 'x</script><script>alert(1)</script>' }, { a: 1 }],
    });
    expect(head.match(/<script type="application\/ld\+json">/gu)).toHaveLength(2);
    expect(head.match(/<\/script>/gu)).toHaveLength(2);
    expect(head).toContain('\\u003c/script>');
    const json = /<script type="application\/ld\+json">(.*?)<\/script>/su.exec(head)?.[1] ?? '';
    expect(JSON.parse(json)).toStrictEqual({ headline: 'x</script><script>alert(1)</script>' });
  });

  it('omits the canonical and og:url when there is no canonical url', () => {
    const head = renderHead({ ...META, canonicalUrl: undefined });
    expect(head).not.toContain('rel="canonical"');
    expect(head).not.toContain('og:url');
  });
});
