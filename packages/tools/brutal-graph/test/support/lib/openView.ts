import type { Page } from 'playwright';

export async function openView(page: Page, url: string, fragment = '#simple'): Promise<void> {
  await page.goto(`${url}${fragment}`);
  await page.locator('.bg-box').first().waitFor();
}
