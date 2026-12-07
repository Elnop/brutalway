import { describe, expect, it } from 'vitest';
import { serializePageData } from '@/features/seo/lib/serializePageData.ts';

const HOSTILE = {
  markdown: '</script><script>alert(1)</script>\n<!--\n& "quoted" \u2028 \u2029',
  entries: [{ sourceKey: 'a', path: 'README.md', title: '<b>' }],
  categories: [],
};

describe('serializePageData', () => {
  it('leaves no raw character that could end the script element', () => {
    const json = serializePageData(HOSTILE);
    expect(json).not.toMatch(/[<>&\u2028\u2029]/u);
  });

  it('round-trips through JSON.parse', () => {
    expect(JSON.parse(serializePageData(HOSTILE))).toStrictEqual(HOSTILE);
  });

  it('is empty when the page has no data', () => {
    expect(serializePageData(undefined)).toBe('');
  });
});
