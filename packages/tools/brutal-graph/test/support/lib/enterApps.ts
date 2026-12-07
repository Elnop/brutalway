import type { Page } from 'playwright';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

export async function enterApps(page: Page): Promise<void> {
  await page
    .locator('.bg-box-head .bg-ellipsis')
    .filter({ hasText: /^apps\/$/u })
    .dblclick();
  await waitForHash(page, (hash) => hash.includes('cwd=apps'));
}
