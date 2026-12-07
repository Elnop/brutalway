import type { Page } from 'playwright';

export async function openMain(page: Page): Promise<void> {
  const main = page.locator('.bg-node').filter({ hasText: 'main.tsx' }).first();
  const opener = page.getByRole('button', { name: 'Ouvrir src/' }).first();
  if ((await opener.count()) > 0) {
    await opener.click();
  }
  await main.waitFor();
}
