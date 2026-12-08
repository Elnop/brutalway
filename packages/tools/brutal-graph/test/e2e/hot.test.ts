import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Locator, Page } from 'playwright';
import { writeHotRepo } from '#test/support/lib/writeHotRepo.ts';
import { openSettings } from '#test/support/lib/openSettings.ts';
import { openView } from '#test/support/lib/openView.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const HOT_FRAGMENT = '#simple?layer=hot';

let cli: RunningCli | null = null;
let repo = '';
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

function urlOf(): string {
  assert.ok(cli !== null);
  return cli.url;
}

async function newPage(width = 1400, height = 900): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width, height } });
  contexts.push(context);
  return context.newPage();
}

async function nodeLabels(page: Page): Promise<string[]> {
  return page.locator('.bg-node .bg-node-label').allTextContents();
}

async function openTopList(page: Page): Promise<Locator> {
  const open = page.getByRole('button', { name: 'Afficher les détails' });
  if ((await open.count()) > 0) {
    await open.click();
  }
  const details = page.getByRole('complementary', { name: 'Détails' });
  await details.waitFor();
  return details;
}

async function topLabels(details: Locator): Promise<string[]> {
  const list = details.locator('.bg-info-list').filter({ hasText: 'Top fichiers' });
  return list.locator('.bg-info-item-label').allTextContents();
}

before(async () => {
  repo = await writeHotRepo();
  cli = await startCli([repo, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await cli?.stop();
  await rm(repo, { recursive: true, force: true });
});

describe('brutal-graph hotspots layer', () => {
  it('opens the hotspots view from the Points chauds card with the top file on it', async () => {
    const page = await newPage();
    await page.goto(urlOf());
    const card = page.locator('.bg-card').filter({ hasText: 'Points chauds' });
    const first = card.locator('.bg-bar-row').first();
    assert.match((await first.textContent()) ?? '', /^a\.ts.*5$/u);
    await card.click();
    await waitForHash(page, (hash) => hash.startsWith('#hot'));
    assert.match(pageHash(page), /^#hot/u);
  });

  it('opens the hotspots view from the link of the details section', async () => {
    const page = await newPage();
    await openView(page, urlOf(), HOT_FRAGMENT);
    const details = await openTopList(page);
    await details.getByRole('link', { name: 'Ouvrir la vue Points chauds' }).click();
    await waitForHash(page, (hash) => hash.startsWith('#hot'));
    assert.match(pageHash(page), /^#hot/u);
  });

  it('lists the top files for the measure and follows the measure switch', async () => {
    const page = await newPage();
    await openView(page, urlOf(), HOT_FRAGMENT);
    const details = await openTopList(page);
    assert.deepEqual(await topLabels(details), [
      'lib/a.ts · 5',
      'lib/b.ts · 2',
      'ui/v.ts · 1',
      'ui/w.ts · 1',
    ]);
    await openSettings(page);
    await page.getByRole('radio', { name: 'Importe', exact: true }).check();
    await waitForHash(page, (hash) => hash.includes('hot.measure=out'));
    assert.deepEqual(await topLabels(details), [
      'main.ts · 3',
      'lib/b.ts · 2',
      'ui/v.ts · 2',
      'app/p.ts · 1',
      'ui/w.ts · 1',
    ]);
    await page.getByRole('radio', { name: 'Les deux' }).check();
    await waitForHash(page, (hash) => hash.includes('hot.measure=both'));
    assert.equal((await topLabels(details))[0], 'lib/a.ts · 5');
  });

  it('badges the hottest files and explains the scale in the legend', async () => {
    const page = await newPage();
    await openView(page, urlOf(), HOT_FRAGMENT);
    assert.ok((await page.locator('.bg-badge-hot').count()) > 0);
    const legend = page.getByRole('group', { name: 'Légende' });
    assert.match((await legend.textContent()) ?? '', /importé par : faible → fort/u);
  });

  it('selects and reveals a file when clicking it in the top list', async () => {
    const page = await newPage();
    await openView(page, urlOf(), HOT_FRAGMENT);
    const details = await openTopList(page);
    await details.getByRole('button', { name: 'lib/b.ts · 2' }).click();
    await waitForHash(page, (hash) => hash.includes('sel=lib/b.ts'));
    assert.equal(await page.locator('.bg-node.bg-selected .bg-node-label').textContent(), 'b.ts');
  });

  it('merges the imports crossing both ways between folders into one count', async () => {
    const page = await newPage();
    await openView(page, urlOf(), `${HOT_FRAGMENT}&shut=lib&shut=ui`);
    await page.locator('.bg-edge-count').first().waitFor();
    const counts = await page.locator('.bg-edge-count').allTextContents();
    assert.deepEqual(counts, ['1 ⇄ 3']);
    assert.ok((await page.locator('.bg-edge-hot').count()) > 0);
  });

  it('restores the plain view when the layer is turned off', async () => {
    const page = await newPage();
    await openView(page, urlOf(), `${HOT_FRAGMENT}&shut=lib&shut=ui&hot.measure=out`);
    await openSettings(page);
    await page.getByRole('radio', { name: 'Aucun' }).check();
    await waitForHash(page, (hash) => !hash.includes('layer='));
    assert.equal(pageHash(page).includes('hot.measure'), false);
    assert.equal(await page.locator('.bg-hot').count(), 0);
    assert.equal(await page.locator('.bg-badge-hot').count(), 0);
    assert.equal(await page.locator('.bg-edge-count').count(), 0);
    assert.equal(
      await page.locator('.bg-info-list').filter({ hasText: 'Top fichiers' }).count(),
      0,
    );
    assert.ok((await nodeLabels(page)).length > 0);
  });

  it('is usable on a narrow screen', async () => {
    const page = await newPage(390, 800);
    await openView(page, urlOf());
    await openSettings(page);
    const picker = page.getByRole('radiogroup', { name: 'Calque' });
    await picker.waitFor();
    await picker.getByRole('radio', { name: 'Points chauds' }).check();
    await waitForHash(page, (hash) => hash.includes('layer=hot'));
    await page
      .getByRole('radiogroup', { name: 'Mesure' })
      .getByRole('radio', { name: 'Importe', exact: true })
      .check();
    await waitForHash(page, (hash) => hash.includes('hot.measure=out'));
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth > document.documentElement.clientWidth',
    );
    assert.equal(overflow, false);
  });
});
