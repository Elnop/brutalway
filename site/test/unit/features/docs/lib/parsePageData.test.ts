import { describe, expect, it } from 'vitest';
import { parsePageData } from '@/features/docs/lib/parsePageData.ts';

describe('parsePageData', () => {
  it('reads the data of a docs page', () => {
    const data = { markdown: '# T', entries: [], categories: [] };
    expect(parsePageData(JSON.stringify(data))).toStrictEqual(data);
  });

  it('gives undefined when there is no text or the text is not page data', () => {
    expect(parsePageData(null)).toBeUndefined();
    expect(parsePageData('')).toBeUndefined();
    expect(parsePageData('{not json')).toBeUndefined();
    expect(parsePageData('{"markdown":1,"entries":[],"categories":[]}')).toBeUndefined();
    expect(parsePageData('{"markdown":"x"}')).toBeUndefined();
  });
});
