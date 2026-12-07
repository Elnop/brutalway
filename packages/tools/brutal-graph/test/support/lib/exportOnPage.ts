import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';

type Exported = { name: string; bytes: Buffer };

type ExportChoice = { format: 'SVG' | 'PNG'; framing: 'Ce que je vois' | 'Tout' };

export async function openExportMenu(page: Page): Promise<void> {
  const toggle = page.getByRole('button', { name: 'Exporter', exact: true });
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
    await toggle.click();
  }
  await page.getByRole('group', { name: 'Exporter' }).waitFor();
}

export async function chooseExport(page: Page, choice: ExportChoice): Promise<void> {
  await openExportMenu(page);
  await page.getByRole('radio', { name: choice.format, exact: true }).check();
  await page.getByRole('radio', { name: choice.framing, exact: true }).check();
}

export async function downloadExport(page: Page, choice: ExportChoice): Promise<Exported> {
  await chooseExport(page, choice);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Télécharger', exact: true }).click();
  const download = await pending;
  const path = await download.path();
  return { name: download.suggestedFilename(), bytes: await readFile(path) };
}
