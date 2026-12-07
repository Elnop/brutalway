import type { Page } from 'playwright';
import { openSettings } from '#test/support/lib/openSettings.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

export async function pressDepth(page: Page, label: string): Promise<void> {
  await openSettings(page);
  await page
    .getByRole('group', { name: 'Profondeur du focus' })
    .getByRole('button', { name: label, exact: true })
    .click();
  await waitForHash(page, (hash) => hash.includes(`depth=${label}`));
}
