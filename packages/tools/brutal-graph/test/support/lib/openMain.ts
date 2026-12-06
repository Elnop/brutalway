import type { Page } from 'playwright';

export async function openMain(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Ouvrir src/' }).first().click();
  await page.locator('.bg-node').filter({ hasText: 'main.tsx' }).first().waitFor();
}
