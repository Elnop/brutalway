import { describe, expect, it } from 'vitest';
import { docJsonLd, landingJsonLd } from '@/features/seo/lib/jsonLd.ts';

const META = {
  description: 'About it.',
  canonicalUrl: 'https://brutalway.elnop.dev/docs/a/b/',
  modifiedAt: '2026-01-02T03:04:05+00:00' as string | undefined,
};

describe('landingJsonLd', () => {
  it('has a WebSite and a SoftwareSourceCode entry', () => {
    const entries = landingJsonLd();
    expect(entries).toContainEqual(
      expect.objectContaining({ '@type': 'WebSite', url: 'https://brutalway.elnop.dev' }),
    );
    expect(entries).toContainEqual(
      expect.objectContaining({
        '@type': 'SoftwareSourceCode',
        codeRepository: 'https://github.com/Elnop/brutalway',
        programmingLanguage: 'TypeScript',
      }),
    );
  });
});

describe('docJsonLd', () => {
  it('describes a TechArticle that is part of the website', () => {
    const [article] = docJsonLd({ title: 'Doc' }, META);
    expect(article).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: 'Doc',
      description: 'About it.',
      url: META.canonicalUrl,
      inLanguage: 'en',
      dateModified: META.modifiedAt,
      isPartOf: { '@type': 'WebSite' },
    });
  });

  it('has no dateModified key when the date is unknown', () => {
    const [article] = docJsonLd({ title: 'Doc' }, { ...META, modifiedAt: undefined });
    expect(article).not.toHaveProperty('dateModified');
  });
});
