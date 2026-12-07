import { describe, expect, it } from 'vitest';
import { pageMeta } from '@/features/seo/lib/pageMeta.ts';

const PAGE = {
  title: 'README',
  markdown: '# README\n\nTemplates for teams.',
  lastModified: '2026-01-02T03:04:05+00:00',
};

const LANDING_DESCRIPTION =
  'Project templates where every convention is a check, for teams of humans and AI agents.';

describe('pageMeta', () => {
  it('describes the landing page', () => {
    const meta = pageMeta({ kind: 'landing', urlPath: '/' }, undefined, undefined);
    expect(meta).toMatchObject({
      title: 'brutalway',
      description: LANDING_DESCRIPTION,
      canonicalUrl: 'https://brutalway.elnop.dev/',
      ogType: 'website',
    });
    expect(meta.jsonLd).toHaveLength(2);
  });

  it('always points the graph canonical at /graph/', () => {
    const meta = pageMeta({ kind: 'graph', urlPath: '/graph/' }, undefined, undefined);
    expect(meta.title).toBe('Dependency graph · brutalway');
    expect(meta.canonicalUrl).toBe('https://brutalway.elnop.dev/graph/');
    expect(meta.canonicalUrl).not.toContain('?');
  });

  it('builds a docs page from its title, source label and first paragraph', () => {
    const route = { kind: 'docs' as const, urlPath: '/docs/brutalway/README/' };
    const meta = pageMeta(route, PAGE, 'Brutalway');
    expect(meta.title).toBe('README · Brutalway · brutalway');
    expect(meta.description).toBe('Templates for teams.');
    expect(meta.canonicalUrl).toBe('https://brutalway.elnop.dev/docs/brutalway/README/');
    expect(meta.ogType).toBe('article');
    expect(meta.modifiedAt).toBe(PAGE.lastModified);
  });

  it('does not repeat a title segment', () => {
    const route = { kind: 'docs' as const, urlPath: '/docs/a/b/' };
    const meta = pageMeta(route, { ...PAGE, title: 'Guide' }, 'Guide');
    expect(meta.title).toBe('Guide · brutalway');
  });

  it('names the file when the doc title collapses to the site name', () => {
    const route = { kind: 'docs' as const, urlPath: '/docs/brutalway/README/' };
    const meta = pageMeta(route, { ...PAGE, title: 'brutalway' }, 'brutalway');
    expect(meta.title).toBe('README · brutalway');
  });

  it('uses the canonical path of the route when it has one', () => {
    const route = {
      kind: 'docs' as const,
      urlPath: '/docs/a/b/',
      canonicalPath: '/packages/p/b/',
    };
    expect(pageMeta(route, PAGE, 'A').canonicalUrl).toBe(
      'https://brutalway.elnop.dev/packages/p/b/',
    );
  });

  it('keeps an encoded url path as is', () => {
    const route = { kind: 'docs' as const, urlPath: '/docs/a/My%20Doc/' };
    const meta = pageMeta(route, PAGE, 'A');
    expect(meta.canonicalUrl).toBe('https://brutalway.elnop.dev/docs/a/My%20Doc/');
    expect(meta.canonicalUrl.endsWith('/')).toBe(true);
  });

  it('falls back to the landing description for a doc without prose', () => {
    const route = { kind: 'docs' as const, urlPath: '/docs/a/b/' };
    const meta = pageMeta(route, { ...PAGE, markdown: '# Only a heading' }, 'A');
    expect(meta.description).toBe(LANDING_DESCRIPTION);
  });

  it('refuses a docs route without a page', () => {
    expect(() => pageMeta({ kind: 'docs', urlPath: '/docs/a/b/' }, undefined, 'A')).toThrow(
      '/docs/a/b/',
    );
  });
});
