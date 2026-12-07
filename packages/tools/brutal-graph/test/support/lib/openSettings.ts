import type { Page } from 'playwright';

export async function openSettings(page: Page): Promise<void> {
  const button = page.getByRole('button', { name: 'Réglages', exact: true });
  if ((await button.getAttribute('aria-expanded')) !== 'true') {
    await button.click();
  }
  await page.getByRole('group', { name: 'Réglages' }).waitFor();
}
