import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { ParsedSvg } from '#test/support/types/ExportTypes.ts';

const PARSE_SOURCE = `(source) => {
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
  const root = parsed.documentElement;
  return {
    valid: parsed.querySelector('parsererror') === null && root.localName === 'svg',
    title: root.querySelector('title')?.textContent ?? '',
    texts: Array.from(root.querySelectorAll('text'), (text) => text.textContent ?? ''),
    width: Number(root.getAttribute('width')),
    height: Number(root.getAttribute('height')),
  };
}`;

function isParsedSvg(value: unknown): value is ParsedSvg {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof Reflect.get(value, 'valid') === 'boolean' &&
    typeof Reflect.get(value, 'title') === 'string' &&
    Array.isArray(Reflect.get(value, 'texts')) &&
    typeof Reflect.get(value, 'width') === 'number' &&
    typeof Reflect.get(value, 'height') === 'number'
  );
}

export async function parseSvgInPage(page: Page, svg: string): Promise<ParsedSvg> {
  const parsed: unknown = await page.evaluate(`(${PARSE_SOURCE})(${JSON.stringify(svg)})`);
  assert.ok(isParsedSvg(parsed));
  return parsed;
}
