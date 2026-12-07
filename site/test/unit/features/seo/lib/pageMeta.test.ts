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

  it('keeps the not-found page out of the index without a canonical', () => {
    const meta = pageMeta({ kind: 'not-found', urlPath: '/404.html' }, undefined, undefined);
    expect(meta.robots).toBe('noindex');
    expect(meta.canonicalUrl).toBeUndefined();
    expect(meta.title).toBe('Page not found · brutalway');
    expect(meta.jsonLd).toStrictEqual([]);
  });

  it('always points the graph canonical at /graph/', () => {
    const meta = pageMeta({ kind: 'graph', urlPath: '/graph/' }, undefined, undefined);
    expect(meta.title).toBe('Dependency graph · brutalway');
    expect(meta.canonicalUrl).toBe('https://brutalway.elnop.dev/graph/');
    expect(meta.canonicalUrl).not.toContain('?');
  });

  it('builds a docs page from its title, source label and first paragraph', () => {
    const route = { kind: 'docs' as const, urlPath: '/docs/brutalway/README/' };
    const meta = pageMeta(route, PAGE, 'Docs');
    expect(meta.title).toBe('README · Docs · brutalway');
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
    expect(meta.canonicalUrl).toMatch(/\/$/u);
  });

  it('falls back to a doc-specific description for a doc without prose', () => {
    const route = { kind: 'docs' as const, urlPath: '/docs/a/b/' };
    const meta = pageMeta(route, { ...PAGE, markdown: '# Only a heading' }, 'A');
    expect(meta.description).toBe('README — A documentation.');
  });

  it('describes a changelog without prose as release notes', () => {
    const route = { kind: 'docs' as const, urlPath: '/packages/x/CHANGELOG/' };
    const meta = pageMeta(route, { ...PAGE, markdown: '# Changelog\n\n## 1.0.0' }, '@brutalway/x');
    expect(meta.description).toBe('Release notes for @brutalway/x.');
  });

  it('does not repeat a title segment that differs only by case', () => {
    const route = { kind: 'docs' as const, urlPath: '/templates/all/README/' };
    const meta = pageMeta(route, { ...PAGE, title: 'Templates' }, 'templates');
    expect(meta.title).toBe('Templates · brutalway');
  });

  it('refuses a docs route without a page', () => {
    expect(() => pageMeta({ kind: 'docs', urlPath: '/docs/a/b/' }, undefined, 'A')).toThrow(
      '/docs/a/b/',
    );
  });
});
