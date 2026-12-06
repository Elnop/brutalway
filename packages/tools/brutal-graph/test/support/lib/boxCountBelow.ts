import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function boxCountBelow(page: Page, limit: number): Promise<void> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if ((await page.locator('.bg-box').count()) < limit) {
      return;
    }
    await page.waitForTimeout(50);
  }
  assert.fail('the box count did not drop');
}
