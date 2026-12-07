import { describe, expect, it } from 'vitest';
import { sitemapXml } from '@/features/seo/lib/sitemapXml.ts';

describe('sitemapXml', () => {
  it('lists one url per entry under an XML header', () => {
    const xml = sitemapXml([
      { urlPath: '/', lastModified: undefined },
      { urlPath: '/graph/', lastModified: undefined },
    ]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset')).toBe(true);
    expect(xml.match(/<url>/gu)).toHaveLength(2);
    expect(xml).toContain('<loc>https://brutalway.elnop.dev/graph/</loc>');
  });

  it('writes lastmod only when defined', () => {
    const xml = sitemapXml([
      { urlPath: '/a/', lastModified: '2026-01-02T03:04:05+00:00' },
      { urlPath: '/b/', lastModified: undefined },
    ]);
    expect(xml.match(/<lastmod>/gu)).toHaveLength(1);
    expect(xml).toContain('<lastmod>2026-01-02T03:04:05+00:00</lastmod>');
  });

  it('escapes XML characters in locations', () => {
    const xml = sitemapXml([{ urlPath: '/a&b<c>"d\'/', lastModified: undefined }]);
    expect(xml).toContain('/a&amp;b&lt;c&gt;&quot;d&apos;/');
    expect(xml).not.toContain('a&b');
  });
});
