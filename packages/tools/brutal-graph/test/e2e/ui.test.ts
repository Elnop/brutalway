import assert from 'node:assert/strict';
import { chmod, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, Page } from 'playwright';
import { boxCountBelow } from '#test/support/lib/boxCountBelow.ts';
import { openMain } from '#test/support/lib/openMain.ts';
import { openSettings } from '#test/support/lib/openSettings.ts';
import { startCli } from '#test/support/lib/startCli.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const FIXTURE = join('test', 'support', 'fixtures', 'monorepo');
const ROOT_BOXES = ['apps', 'libs', 'same', 'my comp'];

let cli: RunningCli | null = null;
let browser: Browser | null = null;
let folder = '';

function boxName(page: Page, name: string) {
  return page
    .locator('.bg-box-head .bg-ellipsis')
    .filter({ hasText: new RegExp(`^${name}/$`, 'u') });
}

async function openApp(): Promise<Page> {
  assert.ok(cli !== null && browser !== null);
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto(cli.url);
  await page.locator('.bg-box').first().waitFor();
  return page;
}

async function lastCrumb(page: Page): Promise<string> {
  return (await page.locator('.bg-trail .bg-crumb').last().textContent()) ?? '';
}

async function recordingEditor(): Promise<string> {
  folder = await mkdtemp(join(tmpdir(), 'brutal-graph-ui-'));
  const editor = join(folder, 'editor.sh');
  await writeFile(editor, `#!/bin/sh\nprintf '%s\\n' "$1" > '${join(folder, 'opened.txt')}'\n`);
  await chmod(editor, 0o755);
  return editor;
}

async function openedPath(): Promise<string> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const text = await readFile(join(folder, 'opened.txt'), 'utf8').catch(() => null);
    if (text?.endsWith('\n') === true) {
      return text.trim();
    }
    await new Promise((done) => setTimeout(done, 50));
  }
  return '';
}

before(async () => {
  cli = await startCli([FIXTURE, '--no-open', '--port', '0'], { VISUAL: await recordingEditor() });
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  await cli?.stop();
  await rm(folder, { recursive: true, force: true });
});

describe('brutal-graph ui', () => {
  it('shows the root folders of the fixture, each with a visible name', async () => {
    const page = await openApp();
    for (const name of ROOT_BOXES) {
      assert.ok(await boxName(page, name).isVisible(), `${name} is visible`);
    }
  });

  it('names the project in the header row and heads the tree with « Arborescence »', async () => {
    const page = await openApp();
    assert.equal(await page.locator('.bg-title').count(), 0);
    assert.equal(await page.locator('.bg-trail .bg-crumb').first().textContent(), 'monorepo');
    assert.match((await page.locator('.bg-project').textContent()) ?? '', /^\d+ fichiers/u);
    assert.equal(
      (await page.locator('.bg-tree-head').textContent())?.startsWith('Arborescence'),
      true,
    );
  });

  it('a click on main.tsx adds an orange edge and keeps the boxes', async () => {
    const page = await openApp();
    await openMain(page);
    const boxes = await page.locator('.bg-box').count();
    const orange = page.locator('.bg-edge-direct');
    assert.equal(await orange.count(), 0);
    await page.locator('.bg-node').filter({ hasText: 'main.tsx' }).first().click();
    await orange.first().waitFor({ state: 'attached' });
    assert.ok((await orange.count()) > 0);
    assert.equal(await page.locator('.bg-box').count(), boxes);
  });

  it('a double click on libs enters it and the breadcrumb goes back', async () => {
    const page = await openApp();
    await boxName(page, 'libs').dblclick();
    await page.locator('.bg-crumb', { hasText: 'libs' }).waitFor({ timeout: 5000 });
    assert.equal(await lastCrumb(page), 'libs');
    assert.equal(await page.locator('.bg-trail-up').count(), 0);
    await page.locator('.bg-crumb').first().click();
    await page.locator('.bg-crumb', { hasText: 'libs' }).waitFor({ state: 'hidden' });
    assert.notEqual(await lastCrumb(page), 'libs');
    assert.ok(await boxName(page, 'apps').isVisible());
  });

  it('the details panel is hidden on load and opens from its floating button', async () => {
    const page = await openApp();
    const open = page.getByRole('button', { name: 'Afficher les détails' });
    assert.equal(await page.locator('.bg-info-hide').count(), 0);
    await open.click();
    await page.locator('.bg-info-hide').waitFor({ timeout: 5000 });
    assert.equal(await open.count(), 0);
  });

  it('the settings panel is closed on load and opens from « Réglages »', async () => {
    const page = await openApp();
    const button = page.getByRole('button', { name: 'Réglages', exact: true });
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('group', { name: 'Réglages' }).count(), 0);
    assert.equal(await page.getByRole('group', { name: 'Zoom' }).count(), 0);
    await button.click();
    await page.getByRole('group', { name: 'Réglages' }).waitFor();
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('.bg-header').getByText('Masquer les tests').count(), 0);
    await button.click();
    await page.getByRole('group', { name: 'Réglages' }).waitFor({ state: 'hidden' });
  });

  it('the « Masquer les tests » checkbox of the panel toggles and keeps it open', async () => {
    const page = await openApp();
    await openSettings(page);
    const checkbox = page.getByRole('checkbox', { name: 'Masquer les tests' });
    assert.equal(await checkbox.isChecked(), true);
    await checkbox.click();
    assert.equal(await checkbox.isChecked(), false);
    await page.getByRole('group', { name: 'Réglages' }).waitFor();
  });

  it('zoom + in the panel raises the zoom value', async () => {
    const page = await openApp();
    await openSettings(page);
    const value = page.locator('.bg-zoom-value');
    const before = Number.parseInt((await value.textContent()) ?? '0', 10);
    await page.getByRole('button', { name: 'Zoomer', exact: true }).click();
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const now = Number.parseInt((await value.textContent()) ?? '0', 10);
      if (now > before) {
        return;
      }
      await page.waitForTimeout(50);
    }
    assert.fail('the zoom value did not rise');
  });

  it('Escape closes the settings panel', async () => {
    const page = await openApp();
    await openSettings(page);
    await page.keyboard.press('Escape');
    await page.getByRole('group', { name: 'Réglages' }).waitFor({ state: 'hidden' });
    assert.equal(
      await page
        .getByRole('button', { name: 'Réglages', exact: true })
        .getAttribute('aria-expanded'),
      'false',
    );
  });

  it('moves focus into the panel on open and back to « Réglages » on Escape', async () => {
    const page = await openApp();
    const button = page.getByRole('button', { name: 'Réglages', exact: true });
    await button.click();
    const first = page.getByRole('checkbox', { name: 'Masquer les dossiers inactifs' });
    await first.waitFor();
    assert.equal(await first.evaluate((node) => node === node.ownerDocument.activeElement), true);
    await page.keyboard.press('Escape');
    await page.getByRole('group', { name: 'Réglages' }).waitFor({ state: 'hidden' });
    assert.equal(await button.evaluate((node) => node === node.ownerDocument.activeElement), true);
  });

  it('shows the depth section only while a file is selected', async () => {
    const page = await openApp();
    await openSettings(page);
    const depth = page.getByRole('group', { name: 'Profondeur du focus' });
    assert.equal(await depth.count(), 0);
    await openMain(page);
    await page.locator('.bg-node').filter({ hasText: 'main.tsx' }).first().click();
    await depth.waitFor();
  });

  it('« Ouvrir » asks the server to open the selected file in the editor', async () => {
    const page = await openApp();
    await openMain(page);
    await page.locator('.bg-node').filter({ hasText: 'main.tsx' }).first().click();
    await page.getByRole('button', { name: 'Afficher les détails' }).click();
    await page.getByRole('button', { name: 'Ouvrir', exact: true }).click();
    assert.equal(
      await openedPath(),
      join(import.meta.dirname, '..', '..', FIXTURE, 'apps/web/src/main.tsx'),
    );
  });

  it('a search with no match says « Aucun résultat » in the sidebar', async () => {
    const page = await openApp();
    await page.locator('.bg-search').fill('zzzz-no-such-file');
    await page.getByText('Aucun résultat', { exact: true }).waitFor({ timeout: 5000 });
    assert.equal(await page.locator('.bg-tree-row').count(), 0);
    await page.locator('.bg-search').fill('main');
    await page.getByText('Aucun résultat', { exact: true }).waitFor({ state: 'hidden' });
  });

  it('the element budget input changes the opened folders and survives a reload', async () => {
    const page = await openApp();
    await openSettings(page);
    const input = page.getByRole('textbox', { name: 'Nombre d’éléments affichés' });
    const auto = page.getByRole('button', { name: 'Auto', exact: true });
    assert.equal(await auto.getAttribute('aria-pressed'), 'false');
    assert.equal(await input.inputValue(), '24');
    await auto.click();
    assert.equal(await auto.getAttribute('aria-pressed'), 'true');
    const automatic = await page.locator('.bg-box').count();
    const shown = Number(await input.inputValue());
    await page.getByRole('button', { name: 'Moins d’éléments' }).click();
    assert.equal(await input.inputValue(), String(Math.max(1, shown - 10)));
    assert.equal(await auto.getAttribute('aria-pressed'), 'false');
    await input.fill('1');
    await input.blur();
    await boxCountBelow(page, automatic);
    await page.reload();
    await page.locator('.bg-box').first().waitFor();
    await openSettings(page);
    assert.equal(await input.inputValue(), '1');
    await input.fill('abc');
    await input.blur();
    assert.equal(await input.inputValue(), '1');
    await page.getByRole('button', { name: 'Plus d’éléments' }).click();
    assert.equal(await input.inputValue(), '11');
    await auto.click();
    assert.equal(await auto.getAttribute('aria-pressed'), 'true');
    await page.reload();
    await page.locator('.bg-box').first().waitFor();
    await openSettings(page);
    assert.equal(await auto.getAttribute('aria-pressed'), 'true');
  });

  it('explains in French when the graph cannot be fetched', async () => {
    assert.ok(cli !== null && browser !== null);
    const page = await browser.newPage();
    await page.route('**/graph.json', (route) => route.abort());
    await page.goto(cli.url);
    const message = page.locator('.bg-load-error');
    await message.waitFor();
    assert.match((await message.textContent()) ?? '', /injoignable/u);
  });
});
