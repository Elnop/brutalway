import type { Page } from 'playwright';
import { openMain } from '#test/support/lib/openMain.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

export async function selectMain(page: Page): Promise<void> {
  await openMain(page);
  await page.locator('.bg-node').filter({ hasText: 'main.tsx' }).first().click();
  await waitForHash(page, (hash) => hash.includes('sel=apps/web/src/main.tsx'));
}
