import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';

type Exported = { name: string; bytes: Buffer };

type ExportFormat = 'SVG' | 'PNG';

type ExportChoice = { format: ExportFormat; framing: 'Ce que je vois' | 'Tout' };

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

async function saveDownload(page: Page): Promise<Exported> {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Télécharger', exact: true }).click();
  const download = await pending;
  const path = await download.path();
  return { name: download.suggestedFilename(), bytes: await readFile(path) };
}

export async function downloadExport(page: Page, choice: ExportChoice): Promise<Exported> {
  await chooseExport(page, choice);
  return saveDownload(page);
}

export async function downloadDrawingExport(page: Page, format: ExportFormat): Promise<Exported> {
  await openExportMenu(page);
  await page.getByRole('radio', { name: format, exact: true }).check();
  return saveDownload(page);
}
