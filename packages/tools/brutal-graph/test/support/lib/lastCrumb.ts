import type { Page } from 'playwright';

export async function lastCrumb(page: Page): Promise<string> {
  return (await page.locator('.bg-trail .bg-crumb').last().textContent()) ?? '';
}
