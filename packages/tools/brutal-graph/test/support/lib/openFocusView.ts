import type { Page } from 'playwright';

export async function openFocusView(page: Page, url: string, fragment: string): Promise<void> {
  await page.goto(`${url}${fragment}`);
  await page.locator('.bg-drawing svg').waitFor();
}
