import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function clipboardText(page: Page): Promise<string> {
  const text: unknown = await page.evaluate('navigator.clipboard.readText()');
  assert.equal(typeof text, 'string');
  return String(text);
}
