import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function historyLength(page: Page): Promise<number> {
  const length: unknown = await page.evaluate('history.length');
  assert.equal(typeof length, 'number');
  return Number(length);
}
