import type { Page } from 'playwright';

export async function waitForHash(page: Page, accepts: (hash: string) => boolean): Promise<void> {
  await page.waitForURL((url) => accepts(url.hash));
}
