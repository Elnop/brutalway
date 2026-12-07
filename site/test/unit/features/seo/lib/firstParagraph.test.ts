import { describe, expect, it } from 'vitest';
import { firstParagraph } from '@/features/seo/lib/firstParagraph.ts';

const FALLBACK = 'fallback sentence';

describe('firstParagraph', () => {
  it('skips the H1 and a badge line', () => {
    const markdown = '# Title\n\n[![ci](x.svg)](https://ci)\n\nThe real paragraph.\n\nOther.';
    expect(firstParagraph(markdown, FALLBACK)).toBe('The real paragraph.');
  });

  it('returns plain text for emphasis, links and inline code', () => {
    expect(firstParagraph('# T\n\nA **bold** [link](u) with `code`', FALLBACK)).toBe(
      'A bold link with code',
    );
  });

  it('strips html tags and comments', () => {
    expect(firstParagraph('<!-- x -->\n\nSome <b>html</b> <br/> here', FALLBACK)).toBe(
      'Some html here',
    );
  });

  it('collapses whitespace over several lines', () => {
    expect(firstParagraph('# T\n\nline one\n  line two\n\nnext', FALLBACK)).toBe(
      'line one line two',
    );
  });

  it('returns the fallback for a heading and a table only', () => {
    expect(firstParagraph('# T\n\n| a | b |\n|---|---|\n| 1 | 2 |\n', FALLBACK)).toBe(FALLBACK);
  });

  it('skips code fences, even with blank lines inside', () => {
    const markdown = '# T\n\n```sh\nnpm i\n\nnpm test\n```\n\nAfter the fence.';
    expect(firstParagraph(markdown, FALLBACK)).toBe('After the fence.');
  });

  it('returns the fallback for an empty document', () => {
    expect(firstParagraph('', FALLBACK)).toBe(FALLBACK);
    expect(firstParagraph('   \n\n', FALLBACK)).toBe(FALLBACK);
  });

  it('returns the fallback when the only paragraph is an image', () => {
    expect(firstParagraph('# T\n\n![logo](a.png)', FALLBACK)).toBe(FALLBACK);
  });

  it('never returns markdown characters from images', () => {
    const result = firstParagraph('# T\n\n![alt text](a.png) Words after', FALLBACK);
    expect(result).toBe('Words after');
  });

  it('truncates a long paragraph at a word boundary with an ellipsis', () => {
    const long = Array.from({ length: 80 }, () => 'word').join(' ');
    const result = firstParagraph(`# T\n\n${long}`, FALLBACK);
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith('…')).toBe(true);
    expect(
      result
        .slice(0, -1)
        .split(' ')
        .every((word) => word === 'word'),
    ).toBe(true);
  });

  it('keeps a 160 character paragraph untouched', () => {
    const exact = 'a'.repeat(160);
    expect(firstParagraph(exact, FALLBACK)).toBe(exact);
  });

  it('cuts a single very long word', () => {
    const result = firstParagraph('x'.repeat(400), FALLBACK);
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith('…')).toBe(true);
  });
});
